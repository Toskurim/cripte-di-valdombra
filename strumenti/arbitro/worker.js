// Hollowbell – arbitro (Cloudflare Worker). Passo 1: avvisi "tocca a te" a gioco chiuso.
// Dati: database D1 collegato come DB. Nessun segreto da configurare: le chiavi degli avvisi le genera da solo.
const VERSIONE = "1.0.1";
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
    env.DB.prepare("CREATE INDEX IF NOT EXISTS sub_p ON sub (p)")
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
export default {
  async fetch(req, env) {
    const u = new URL(req.url), or = req.headers.get("Origin") || "", cors = { "Access-Control-Allow-Origin": ORIGINI.includes(or) ? or : ORIGINI[0], "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" };
    const json = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, cors) });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    try {
      if (u.pathname === "/") return json({ ok: true, nome: "hollowbell-arbitro", versione: VERSIONE });
      if (!env.DB) return json({ errore: "database non collegato" }, 500);
      await prepara(env);
      if (u.pathname === "/vapid") return json({ k: (await chiavi(env)).pub });
      if (u.pathname === "/attesa") {
        const e = pulito(u.searchParams.get("e"), 64), r = await env.DB.prepare("SELECT msg FROM att WHERE e=? ORDER BY t DESC LIMIT 1").bind(e).first();
        return json(r && r.msg ? JSON.parse(r.msg) : {});
      }
      if (req.method !== "POST") return json({ errore: "non trovato" }, 404);
      let d; try { d = JSON.parse((await req.text()).slice(0, 8000)); } catch (_) { return json({ errore: "richiesta non valida" }, 400); }
      if (u.pathname === "/iscrivi") {
        const ep = String(d.endpoint || ""); if (!endpointValido(ep) || ep.length > 1000) return json({ errore: "indirizzo non valido" }, 400);
        const e = await sha(ep), g = pulito(d.g, 24).toLowerCase(), l = d.l === "en" ? "en" : "it", pp = (Array.isArray(d.pp) ? d.pp : []).map(x => pulito(x, 64)).filter(x => /^[0-9a-f]{64}$/.test(x)).slice(0, 30);
        const ops = [env.DB.prepare("DELETE FROM sub WHERE e=?").bind(e)];
        if (g) for (const p of pp) ops.push(env.DB.prepare("INSERT OR REPLACE INTO sub (e, p, g, endpoint, l) VALUES (?, ?, ?, ?, ?)").bind(e, p, g, ep, l));
        await env.DB.batch(ops); return json({ ok: true, party: g ? pp.length : 0 });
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
