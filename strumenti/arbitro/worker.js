// Hollowbell – arbitro (Cloudflare Worker).
// Passo 1: avvisi "tocca a te" a gioco chiuso. Passo 2: sfida della settimana giocata qui, con dadi e punteggio decisi dall'arbitro.
import { Motore, MAPPE, BIOMI, Arena, VERSIONE as V_MOTORE } from "./motore.js";
import ARENE from "./arene.txt";
import SFIDE from "./sfide.txt";
// Dati: database D1 collegato come DB. Nessun segreto da configurare: le chiavi degli avvisi le genera da solo.
const VERSIONE = "3.3";
const ORIGINI = ["https://toskurim.github.io", "http://localhost:8765", "http://localhost:8770"];
const CONTATTO = "https://toskurim.github.io/cripte-di-valdombra/";
const PAUSA = 60;            // secondi minimi tra due avvisi allo stesso dispositivo per lo stesso party
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const txt = s => new TextEncoder().encode(s);
const sha = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", txt(s)))].map(x => x.toString(16).padStart(2, "0")).join("");
const pulito = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
let pronto = false;
async function prepara(env) {
  if (pronto) return;
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS cfg (k TEXT PRIMARY KEY, v TEXT)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS sub (e TEXT, p TEXT, g TEXT, endpoint TEXT, l TEXT, PRIMARY KEY (e, p))"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS att (e TEXT, p TEXT, msg TEXT, t INTEGER, PRIMARY KEY (e, p))"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS sub_p ON sub (p)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS gara (kk TEXT, w INTEGER, rev INTEGER, s TEXT, m TEXT, t INTEGER, PRIMARY KEY (kk, w))"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS arena (id TEXT PRIMARY KEY, cod TEXT, pub INTEGER, kka TEXT, kkb TEXT, stato TEXT, rev INTEGER, s TEXT, m TEXT, da TEXT, t INTEGER)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS arena_cod ON arena (cod, stato)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS classifica (w INTEGER, kk TEXT, n TEXT, p INTEGER, giri INTEGER, r INTEGER, t INTEGER, PRIMARY KEY (w, kk))")
  ]);
  pronto = true;
}
async function chiavi(env) {
  const r = await env.DB.prepare("SELECT v FROM cfg WHERE k='vapid'").first();
  if (r) return JSON.parse(r.v);
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const v = { priv: await crypto.subtle.exportKey("jwk", kp.privateKey), pub: b64u(await crypto.subtle.exportKey("raw", kp.publicKey)) };
  await env.DB.prepare("INSERT OR IGNORE INTO cfg (k, v) VALUES ('vapid', ?)").bind(JSON.stringify(v)).run();
  return JSON.parse((await env.DB.prepare("SELECT v FROM cfg WHERE k='vapid'").first()).v);
}
async function spingi(env, endpoint) {
  const v = await chiavi(env), u = new URL(endpoint);
  const testa = b64u(txt(JSON.stringify({ typ: "JWT", alg: "ES256" }))), corpo = b64u(txt(JSON.stringify({ aud: u.origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: CONTATTO })));
  const k = await crypto.subtle.importKey("jwk", v.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const firma = b64u(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, txt(testa + "." + corpo)));
  const r = await fetch(endpoint, { method: "POST", headers: { Authorization: "vapid t=" + testa + "." + corpo + "." + firma + ", k=" + v.pub, TTL: "86400", Urgency: "high", "Content-Length": "0" } });
  return r.status;
}
const endpointValido = e => { try { const u = new URL(e); return u.protocol === "https:" && /(^|\.)(googleapis\.com|mozilla\.com|mozaws\.net|push\.apple\.com|windows\.com|notify\.windows\.com)$/.test(u.hostname); } catch (_) { return false; } };
const TESTI = {
  it: { turno: n => "Nel party «" + n + "» tocca a te!", villaggio: n => "Nel party «" + n + "» ti aspettano al villaggio." },
  en: { turno: n => "In party «" + n + "» it's your turn!", villaggio: n => "In party «" + n + "» they are waiting for you at the village." }
};
/* ---------- sfida della settimana giocata sull'arbitro ---------- */
const settimana = () => Math.floor((Date.now() / 86400000 + 3) / 7);
const AZIONI = ["mossa", "innesca", "tira", "muovi", "attacca", "abilita", "scegliAb", "bevi", "rianima", "usa", "fine", "passa", "cpu", "incontro", "gallina", "esci", "equipa"];
const AZIONI_ARENA = ["mossa", "innesca", "tira", "muovi", "attacca", "abilita", "scegliAb", "bevi", "rianima", "usa", "fine", "passa"];
function sfidaPronta(w) { const i = SFIDE.indexOf("\n" + w + "\t"); if (i < 0) return null; const a = i + 2 + String(w).length, b = SFIDE.indexOf("\n", a); return JSON.parse(SFIDE.slice(a, b)); }
function montaMappa(k, mj) { const m = typeof mj === "string" ? JSON.parse(mj) : mj; m.g = m.g.map(r => r.split("")); m.stanzaDi = Int16Array.from(m.stanzaDi, c => c.charCodeAt(0) - 66); m.bio = BIOMI[m.bio]; m.chiusi = null; for (const q in MAPPE) delete MAPPE[q]; MAPPE[k] = m; }
const chiaveMappa = s => s.livello + ":" + s.seme + ":" + ((s.vie && s.vie[s.livello]) || "a");
// un argomento può essere anche la strada scelta a mano: una lista di caselle [x,y]
const argomento = v => v === null || typeof v === "boolean" || (typeof v === "number" && isFinite(v)) ? v : typeof v === "string" ? v.slice(0, 40)
  : Array.isArray(v) && v.length && v.length <= 80 && v.every(c => Array.isArray(c) && c.length === 2 && Number.isInteger(c[0]) && Number.isInteger(c[1])) ? v.map(c => [c[0], c[1]]) : undefined;
function nuovaGara(w, nome, chi, posti, r, seq) { const P = sfidaPronta(w); if (!P) return null; const s = P.s; s.nome = nome; s.capo = chi; s.posti = posti; if (r) s.sfida.r = r;
  const ora = Date.now(); s.log.forEach(e => { e.q = ++seq; e.o = ora; if (e.t === "sfida") e.chi = chi; }); s.seq = seq; s.ora = ora; return { s, m: JSON.stringify(P.m), k: P.k }; }
async function segnaPunti(env, kk, s) { const S = s.sfida; if (!S || typeof S.p !== "number") return; const v = await env.DB.prepare("SELECT p FROM classifica WHERE w=? AND kk=?").bind(S.w, kk).first(); if (v && v.p >= S.p) return;
  await env.DB.prepare("INSERT OR REPLACE INTO classifica (w, kk, n, p, giri, r, t) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(S.w, kk, pulito(s.capo, 14) || "?", S.p, S.giri | 0, S.r | 0, Math.floor(Date.now() / 1000)).run(); }
async function gara(u, req, env, json, d) {
  if (u.pathname === "/gara/classifica") { const w = +u.searchParams.get("w") || settimana(), kk = pulito(u.searchParams.get("kk"), 64);
    const l = (await env.DB.prepare("SELECT kk, n, p, giri, r FROM classifica WHERE w=? ORDER BY p DESC, t ASC LIMIT 50").bind(w).all()).results || [];
    return json({ w, lista: l.map(x => ({ n: x.n, p: x.p, giri: x.giri, r: x.r, io: !!kk && x.kk === kk })) }); }
  if (u.pathname === "/gara/stato") { const kk = pulito(u.searchParams.get("kk"), 64), w = +u.searchParams.get("w"), rev = +u.searchParams.get("rev") || 0;
    const x = await env.DB.prepare("SELECT rev, s FROM gara WHERE kk=? AND w=?").bind(kk, w).first(); if (!x) return json({ manca: 1 }); return json(x.rev > rev ? { rev: x.rev, s: x.s, v: V_MOTORE } : { rev: x.rev, v: V_MOTORE }); }
  if (!d) return json({ errore: "non trovato" }, 404);
  const kk = pulito(d.kk, 64), w = +d.w; if (!/^[0-9a-f]{64}$/.test(kk)) return json({ errore: "party non valido" }, 400);
  if (u.pathname === "/gara/entra") { if (w !== settimana()) return json({ errore: "settimana non valida", w: settimana() }, 400);
    const x = await env.DB.prepare("SELECT rev, s FROM gara WHERE kk=? AND w=?").bind(kk, w).first(); if (x && !d.nuova) return json({ ok: true, rev: x.rev, s: x.s, v: V_MOTORE });
    let posti = (Array.isArray(d.posti) ? d.posti : []).slice(0, 4).map(g => ({ g: pulito(g, 24) || null })); while (posti.length < 4) posti.push({ g: null });
    const chi = pulito(d.chi, 24); if (!chi) return json({ errore: "manca il nome" }, 400); if (!posti.some(q => q.g)) posti[0] = { g: chi };
    let r = 0, seq = 0; if (x) { try { const v = JSON.parse(x.s); if (v.fase !== "fine") r = ((v.sfida && v.sfida.r) | 0) + 1; seq = v.seq | 0; } catch (_) {} }
    const G = nuovaGara(w, pulito(d.nome, 40), chi, posti, r, seq); if (!G) return json({ errore: "sfida non pronta" }, 503);
    const rev = (x ? x.rev : 0) + 1, sj = JSON.stringify(G.s); await env.DB.prepare("INSERT OR REPLACE INTO gara (kk, w, rev, s, m, t) VALUES (?, ?, ?, ?, ?, ?)").bind(kk, w, rev, sj, G.m, Math.floor(Date.now() / 1000)).run();
    return json({ ok: true, rev, s: sj, v: V_MOTORE }); }
  if (u.pathname === "/gara/azione") { const az = Array.isArray(d.az) ? d.az : [], nome = az[0];
    const x = await env.DB.prepare("SELECT rev, s, m FROM gara WHERE kk=? AND w=?").bind(kk, w).first(); if (!x) return json({ manca: 1 });
    if (x.rev !== +d.rev) return json({ ok: false, rev: x.rev, s: x.s });
    const s = JSON.parse(x.s); let esito;
    if (nome === "riprova") { if (s.fase !== "sconfitta") return json({ ok: false, rev: x.rev });
      const G = nuovaGara(w, s.nome, s.capo, s.posti, ((s.sfida && s.sfida.r) | 0) + 1, s.seq | 0); if (!G) return json({ errore: "sfida non pronta" }, 503);
      const sj = JSON.stringify(G.s); const q = await env.DB.prepare("UPDATE gara SET rev=?, s=?, m=?, t=? WHERE kk=? AND w=? AND rev=?").bind(x.rev + 1, sj, G.m, Math.floor(Date.now() / 1000), kk, w, x.rev).run();
      return q.meta && q.meta.changes ? json({ ok: true, rev: x.rev + 1, s: sj }) : json({ ok: false, rev: x.rev }); }
    if (!AZIONI.includes(nome) || az.length > 6) return json({ ok: false, rev: x.rev, errore: "azione non ammessa" });
    const arg = az.slice(1).map(argomento); if (arg.some(v => v === undefined)) return json({ ok: false, rev: x.rev, errore: "argomenti non validi" });
    if (s.fase !== "gioco" && s.fase !== "sconfitta") return json({ ok: false, rev: x.rev });
    montaMappa(chiaveMappa(s), x.m);
    try { esito = Motore[nome](s, ...arg); } catch (err) { return json({ ok: false, rev: x.rev, errore: "mossa non valida" }); }
    if (esito === false) return json({ ok: false, rev: x.rev });
    s.ora = Date.now(); const sj = JSON.stringify(s);
    const q = await env.DB.prepare("UPDATE gara SET rev=?, s=?, t=? WHERE kk=? AND w=? AND rev=?").bind(x.rev + 1, sj, Math.floor(Date.now() / 1000), kk, w, x.rev).run();
    if (!(q.meta && q.meta.changes)) return json({ ok: false, rev: x.rev });
    if (s.fase === "fine") await segnaPunti(env, kk, s);
    return json({ ok: true, rev: x.rev + 1, s: sj }); }
  return json({ errore: "non trovato" }, 404);
}
/* ---------- arena: party contro party ---------- */
const ora = () => Math.floor(Date.now() / 1000);
const casuale = n => { const b = new Uint8Array(n); crypto.getRandomValues(b); return b; };
const nuovoId = () => [...casuale(8)].map(x => x.toString(16).padStart(2, "0")).join("");
const nuovoCodice = () => [...casuale(5)].map(x => "ABCDEFGHJKLMNPQRSTUVWXYZ"[x % 24]).join("");
const quante = () => { let n = 0, i = 0; while ((i = ARENE.indexOf("\n", i) + 1) > 0) n++; return Math.max(0, n - 1); };
function arenaPronta(k) { const i = ARENE.indexOf("\n" + k + "\t"); if (i < 0) return null; const a = i + 2 + String(k).length, b = ARENE.indexOf("\n", a); return JSON.parse(ARENE.slice(a, b)); }
const postiSquadra = (l, chi) => { const p = (Array.isArray(l) ? l : []).slice(0, 4).map(g => ({ g: pulito(g, 24) || chi })); while (p.length < 4) p.push({ g: chi }); return p; };
const vistaPer = (x, kk) => JSON.stringify(Arena.per(JSON.parse(x.s), kk === x.kka ? 0 : 1));
function chiudiArena(s, vince, resa) { s.fase = "fine"; s.arena.vince = vince; if (resa) s.arena.resa = 1; const o = Date.now(); for (const L of [s, s.riv]) { L.log.push({ t: "arenafine", q: ++L.seq, o }); } }
async function arena(u, req, env, json, d) {
  if (u.pathname === "/arena/stato") { const id = pulito(u.searchParams.get("id"), 32), kk = pulito(u.searchParams.get("kk"), 64), rev = +u.searchParams.get("rev") || 0;
    const x = await env.DB.prepare("SELECT kka, kkb, stato, rev, s, cod, t FROM arena WHERE id=?").bind(id).first(); if (!x || (kk !== x.kka && kk !== x.kkb)) return json({ manca: 1 });
    if (x.stato === "attesa") { if (ora() - x.t > 20) await env.DB.prepare("UPDATE arena SET t=? WHERE id=? AND stato='attesa'").bind(ora(), id).run(); return json({ attesa: 1, cod: x.cod }); }
    const fermo = x.stato === "gioco" ? ora() - x.t : 0; return json(x.rev > rev ? { rev: x.rev, s: vistaPer(x, kk), v: V_MOTORE, fermo } : { rev: x.rev, v: V_MOTORE, fermo }); }
  if (!d) return json({ errore: "non trovato" }, 404);
  const kk = pulito(d.kk, 64); if (!/^[0-9a-f]{64}$/.test(kk)) return json({ errore: "party non valido" }, 400);
  if (u.pathname === "/arena/apri") { const chi = pulito(d.chi, 24), nome = pulito(d.nome, 40) || chi, cod = pulito(d.cod, 5).toUpperCase(); if (!chi) return json({ errore: "manca il nome" }, 400);
    const squadra = JSON.stringify({ nome, posti: postiSquadra(d.posti, chi) });
    // si entra in una sfida che aspetta: quella del codice, oppure una pubblica ancora viva (chi l'ha creata la tiene viva ogni 20 secondi)
    let x = null;
    if (cod) { x = await env.DB.prepare("SELECT id, kka, da FROM arena WHERE cod=? AND stato='attesa' ORDER BY t DESC LIMIT 1").bind(cod).first(); if (!x) return json({ errore: "codice" }); if (x.kka === kk) return json({ errore: "stesso" }); }
    else if (d.pub) x = await env.DB.prepare("SELECT id, kka, da FROM arena WHERE pub=1 AND stato='attesa' AND kka<>? AND t>? ORDER BY t ASC LIMIT 1").bind(kk, ora() - 50).first();
    if (x) { const n = quante(), P = arenaPronta(casuale(1)[0] % Math.max(1, n)); if (!P) return json({ errore: "arena non pronta" }, 503);
      const A = JSON.parse(x.da), B = JSON.parse(squadra), s = P.s, o = Date.now(); s.nome = "Arena"; s.capo = ""; s.posti = A.posti; s.riv.posti = B.posti; s.arena.nomi = [A.nome, B.nome]; s.ora = o; s.log.forEach(e => e.o = o); s.riv.log.forEach(e => e.o = o);
      const q = await env.DB.prepare("UPDATE arena SET kkb=?, stato='gioco', rev=1, s=?, m=?, t=? WHERE id=? AND stato='attesa'").bind(kk, JSON.stringify(s), JSON.stringify({ k: P.k, m: P.m }), ora(), x.id).run();
      if (!(q.meta && q.meta.changes)) return json({ errore: "occupata" });
      return json({ ok: true, id: x.id, rev: 1, s: JSON.stringify(Arena.per(s, 1)), v: V_MOTORE }); }
    // nessuno in attesa: si apre una sfida nuova (una sola per party)
    await env.DB.prepare("DELETE FROM arena WHERE kka=? AND stato='attesa'").bind(kk).run();
    const id = nuovoId(), c = nuovoCodice(); await env.DB.prepare("INSERT INTO arena (id, cod, pub, kka, kkb, stato, rev, s, m, da, t) VALUES (?, ?, ?, ?, '', 'attesa', 0, '', '', ?, ?)").bind(id, c, d.pub ? 1 : 0, kk, squadra, ora()).run();
    return json({ ok: true, id, cod: c, attesa: 1, v: V_MOTORE }); }
  const id = pulito(d.id, 32), x = await env.DB.prepare("SELECT kka, kkb, stato, rev, s, m FROM arena WHERE id=?").bind(id).first(); if (!x || (kk !== x.kka && kk !== x.kkb)) return json({ manca: 1 });
  const io = kk === x.kka ? 0 : 1;
  if (u.pathname === "/arena/lascia") { if (x.stato === "attesa") { await env.DB.prepare("DELETE FROM arena WHERE id=? AND stato='attesa'").bind(id).run(); return json({ ok: true }); }
    if (x.stato !== "gioco") return json({ ok: true }); const s = JSON.parse(x.s); chiudiArena(s, 1 - io, 1); await env.DB.prepare("UPDATE arena SET stato='fine', rev=?, s=?, t=? WHERE id=? AND rev=?").bind(x.rev + 1, JSON.stringify(s), ora(), id, x.rev).run(); return json({ ok: true }); }
  if (u.pathname === "/arena/reclama") { if (x.stato !== "gioco") return json({ ok: false }); const s = JSON.parse(x.s), r = await env.DB.prepare("SELECT t FROM arena WHERE id=?").bind(id).first();
    if (s.sq === io || ora() - r.t < 180) return json({ ok: false }); chiudiArena(s, io, 1); await env.DB.prepare("UPDATE arena SET stato='fine', rev=?, s=?, t=? WHERE id=? AND rev=?").bind(x.rev + 1, JSON.stringify(s), ora(), id, x.rev).run(); return json({ ok: true }); }
  if (u.pathname === "/arena/azione") { if (x.stato !== "gioco") return json({ ok: false, rev: x.rev, s: vistaPer(x, kk) }); if (x.rev !== +d.rev) return json({ ok: false, rev: x.rev, s: vistaPer(x, kk) });
    const s = JSON.parse(x.s), az = Array.isArray(d.az) ? d.az : [], nome = az[0]; if (s.sq !== io || s.fase !== "gioco") return json({ ok: false, rev: x.rev });
    if (!AZIONI_ARENA.includes(nome) || az.length > 6) return json({ ok: false, rev: x.rev, errore: "azione non ammessa" });
    const arg = az.slice(1).map(argomento); if (arg.some(v => v === undefined)) return json({ ok: false, rev: x.rev, errore: "argomenti non validi" });
    const mm = JSON.parse(x.m); montaMappa(mm.k, mm.m);
    const prima = {}; s.mostri.forEach(m => { if (m.er != null) prima[m.er] = m.pv; }); const chi = s.turno, seqPrima = s.seq; let esito;
    try { esito = Motore[nome](s, ...arg); } catch (err) { return json({ ok: false, rev: x.rev, errore: "mossa non valida" }); }
    if (esito === false) return json({ ok: false, rev: x.rev });
    s.uscire = null; if (s.fase !== "gioco" && s.fase !== "fine") s.fase = "gioco";
    // racconto per l'altra squadra: chi ha colpito chi
    const R = s.riv, o = Date.now(); let colpi = 0;
    for (const j in prima) { const m = s.mostri.find(q => q.er === +j), pv = m ? Math.max(0, m.pv) : 0, dd = prima[j] - pv; if (dd > 0) { colpi++; R.log.push({ t: "rivale", k: "colpo", da: chi, su: +j, d: dd, pv, ko: pv <= 0 ? 1 : 0, q: ++R.seq, o }); } }
    if (!colpi && (nome === "abilita" || nome === "mossa")) R.log.push({ t: "rivale", k: "abil", da: chi, ab: typeof arg[0] === "string" ? arg[0] : "", q: ++R.seq, o });
    else if (!colpi && nome === "attacca") R.log.push({ t: "rivale", k: "vuoto", da: chi, q: ++R.seq, o });
    if (R.log.length > 70) R.log.splice(0, R.log.length - 70);
    let stato = "gioco"; const v = Arena.finita(s);
    if (v != null) { chiudiArena(s, v, 0); stato = "fine"; }
    else if (s.turno === 4) { Arena.scambia(s); const w2 = Arena.finita(s); if (w2 != null) { chiudiArena(s, w2, 0); stato = "fine"; } }
    s.ora = o; const sj = JSON.stringify(s), q = await env.DB.prepare("UPDATE arena SET rev=?, s=?, stato=?, t=? WHERE id=? AND rev=?").bind(x.rev + 1, sj, stato, ora(), id, x.rev).run();
    if (!(q.meta && q.meta.changes)) return json({ ok: false, rev: x.rev });
    return json({ ok: true, rev: x.rev + 1, s: JSON.stringify(Arena.per(s, io)) }); }
  return json({ errore: "non trovato" }, 404);
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url), or = req.headers.get("Origin") || "", cors = { "Access-Control-Allow-Origin": ORIGINI.includes(or) ? or : ORIGINI[0], "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" };
    const json = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, cors) });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    try {
      if (u.pathname === "/") return json({ ok: true, nome: "hollowbell-arbitro", versione: VERSIONE, motore: V_MOTORE, settimana: settimana() });
      if (!env.DB) return json({ errore: "database non collegato" }, 500);
      await prepara(env);
      if (u.pathname === "/vapid") return json({ k: (await chiavi(env)).pub });
      if (u.pathname === "/attesa") {
        const e = pulito(u.searchParams.get("e"), 64), r = await env.DB.prepare("SELECT msg FROM att WHERE e=? ORDER BY t DESC LIMIT 1").bind(e).first();
        return json(r && r.msg ? JSON.parse(r.msg) : {});
      }
      if (req.method !== "POST") return u.pathname.startsWith("/gara/") ? gara(u, req, env, json, null) : u.pathname.startsWith("/arena/") ? arena(u, req, env, json, null) : json({ errore: "non trovato" }, 404);
      let d; try { d = JSON.parse((await req.text()).slice(0, 8000)); } catch (_) { return json({ errore: "richiesta non valida" }, 400); }
      if (u.pathname.startsWith("/gara/")) return gara(u, req, env, json, d);
      if (u.pathname.startsWith("/arena/")) return arena(u, req, env, json, d);
      if (u.pathname === "/iscrivi") {
        const ep = String(d.endpoint || ""); if (!endpointValido(ep) || ep.length > 1000) return json({ errore: "indirizzo non valido" }, 400);
        const e = await sha(ep), g = pulito(d.g, 24).toLowerCase(), l = d.l === "en" ? "en" : "it", pp = (Array.isArray(d.pp) ? d.pp : []).map(x => pulito(x, 64)).filter(x => /^[0-9a-f]{64}$/.test(x)).slice(0, 30);
        // un nome per ogni party: lo stesso giocatore puo' chiamarsi in modo diverso nei vari party
        const voci = Array.isArray(d.voci) ? d.voci.slice(0, 30).map(v => ({ p: pulito(v && v.p, 64), g: pulito(v && v.g, 24).toLowerCase() })).filter(v => /^[0-9a-f]{64}$/.test(v.p) && v.g) : pp.filter(() => g).map(p => ({ p, g }));
        const ops = [env.DB.prepare("DELETE FROM sub WHERE e=?").bind(e)];
        for (const v of voci) ops.push(env.DB.prepare("INSERT OR REPLACE INTO sub (e, p, g, endpoint, l) VALUES (?, ?, ?, ?, ?)").bind(e, v.p, v.g, ep, l));
        await env.DB.batch(ops); return json({ ok: true, party: voci.length });
      }
      if (u.pathname === "/turno") {
        const p = pulito(d.p, 64); if (!/^[0-9a-f]{64}$/.test(p)) return json({ errore: "party non valido" }, 400);
        const gg = (Array.isArray(d.gg) ? d.gg : []).map(x => pulito(x, 24).toLowerCase()).filter(Boolean).slice(0, 4), nome = pulito(d.nome, 40), tipo = d.tipo === "villaggio" ? "villaggio" : "turno", ora = Math.floor(Date.now() / 1000);
        if (!gg.length) return json({ ok: true, inviati: 0 });
        const righe = (await env.DB.prepare("SELECT e, g, endpoint, l FROM sub WHERE p=?").bind(p).all()).results || []; let inviati = 0;
        for (const r of righe) {
          if (!gg.includes(r.g)) continue;
          const a = await env.DB.prepare("SELECT t FROM att WHERE e=? AND p=?").bind(r.e, p).first(); if (a && ora - a.t < PAUSA) continue;
          const msg = { testo: (TESTI[r.l] || TESTI.it)[tipo](nome), tag: "p" + p.slice(0, 12) };
          await env.DB.prepare("INSERT OR REPLACE INTO att (e, p, msg, t) VALUES (?, ?, ?, ?)").bind(r.e, p, JSON.stringify(msg), ora).run();
          let st = 0; try { st = await spingi(env, r.endpoint); } catch (_) { st = 0; }
          if (st === 404 || st === 410) await env.DB.batch([env.DB.prepare("DELETE FROM sub WHERE e=?").bind(r.e), env.DB.prepare("DELETE FROM att WHERE e=?").bind(r.e)]);
          else if (st >= 200 && st < 300) inviati++;
        }
        return json({ ok: true, inviati });
      }
      return json({ errore: "non trovato" }, 404);
    } catch (err) { return json({ errore: "errore interno", dettaglio: String(err && err.message || err).slice(0, 200) }, 500); }
  }
};
