// due squadre giocate da un programma semplice: si avvicinano e si attaccano. Controlla regole, scambio dei turni, vittoria.
import { readFileSync, writeFileSync } from "node:fs"; import { d1 } from "./d1finto.mjs"; import { Motore as MT, MAPPE, mappaDi, clona } from "./motore.js";
writeFileSync("./_sfide.mjs","export default "+JSON.stringify(readFileSync("./sfide.txt","utf8"))+";"); writeFileSync("./_arene.mjs","export default "+JSON.stringify(readFileSync("./arene.txt","utf8"))+";");
writeFileSync("./_worker.mjs",readFileSync("./worker.js","utf8").replace('"./sfide.txt"','"./_sfide.mjs"').replace('"./arene.txt"','"./_arene.mjs"'));
const W=(await import("./_worker.mjs")).default, env={DB:d1()};
const J=async(p,b)=>(await W.fetch(new Request("http://x"+p,b?{method:"POST",body:JSON.stringify(b)}:{}),env)).json();
const KA="a".repeat(64), KB="b".repeat(64);
const a0=await J("/arena/apri",{kk:KA,nome:"Lupi",chi:"Andrea",posti:["Andrea",null,"Pippo",null],pub:0}); console.log("A apre:",a0.ok,a0.cod,a0.attesa);
console.log("codice sbagliato:",JSON.stringify(await J("/arena/apri",{kk:KB,nome:"Orsi",chi:"Zoe",posti:[],cod:"ZZZZZ"})), "stesso party:",JSON.stringify(await J("/arena/apri",{kk:KA,nome:"Lupi",chi:"Andrea",posti:[],cod:a0.cod})));
console.log("A in attesa:",JSON.stringify(await J("/arena/stato?id="+a0.id+"&kk="+KA+"&rev=0")));
const b0=await J("/arena/apri",{kk:KB,nome:"Orsi",chi:"Zoe",posti:[null,null,null,null],cod:a0.cod}); console.log("B entra:",b0.ok,"rev",b0.rev);
const id=a0.id; const vedi=async kk=>{ const x=await J("/arena/stato?id="+id+"&kk="+kk+"&rev=0"); return {rev:x.rev,s:JSON.parse(x.s)}; };
let va=await vedi(KA), vb=await vedi(KB);
console.log("A vede: turno",va.s.turno,"posti",va.s.posti.map(p=>p.g).join("/"),"eroi",va.s.eroi.map(h=>h.x+","+h.y).join(" "),"rivali",va.s.mostri.map(m=>m.x+","+m.y).join(" "),"io",va.s.arena.io,"nomi",va.s.arena.nomi.join(" vs "));
console.log("B vede: turno",vb.s.turno,"passo",vb.s.passo,"posti",vb.s.posti.map(p=>p.g).join("/"),"eroi",vb.s.eroi.map(h=>h.x+","+h.y).join(" "),"rivali",vb.s.mostri.map(m=>m.x+","+m.y).join(" "),"io",vb.s.arena.io,"log",vb.s.log.map(e=>e.t).join(","));
console.log("B prova a muovere fuori turno:",JSON.stringify(await J("/arena/azione",{id,kk:KB,rev:vb.rev,az:["tira"]})).slice(0,60));
console.log("un estraneo guarda:",JSON.stringify(await J("/arena/stato?id="+id+"&kk="+"c".repeat(64)+"&rev=0")));
// gioco automatico
const bfs=(M,s,da,verso)=>{ const W=M.W, d=new Int32Array(W*M.H).fill(-1), q=[[verso.x,verso.y]]; d[verso.y*W+verso.x]=0; for(let i=0;i<q.length;i++){ const [x,y]=q[i]; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const a=x+dx,b=y+dy; if(M.g[b]&&M.g[b][a]!=="#"&&d[b*W+a]<0&&".,D".includes(M.g[b][a])){ d[b*W+a]=d[y*W+x]+1; q.push([a,b]); } } } return d; };
let n=0, colpi=0, scambi=0, ultimoSq=0, errori=[], mosse=0, rivaliVisti=0;
for(;n<900;n++){ const kk=(await J("/arena/stato?id="+id+"&kk="+KA+"&rev=0")); const sA=JSON.parse(kk.s); if(sA.fase==="fine") break; const mio=sA.turno<4?KA:KB; const x=await J("/arena/stato?id="+id+"&kk="+mio+"&rev=0"), s=JSON.parse(x.s), rev=x.rev;
  if(s.turno>3){ errori.push("nessuno ha il turno"); break; } const sq=s.arena.io; if(sq!==ultimoSq){ scambi++; ultimoSq=sq; }
  rivaliVisti+=s.log.filter(e=>e.t==="rivale").length?1:0;
  const h=s.eroi[s.turno]; let az;
  // la mappa serve per scegliere dove andare: la rigenero in locale come fa il gioco
  const M=mappaDi(s), vivi=s.mostri.filter(m=>m.er!=null), bers=vivi.slice().sort((p,q)=>(Math.abs(p.x-h.x)+Math.abs(p.y-h.y))-(Math.abs(q.x-h.x)+Math.abs(q.y-h.y)))[0];
  if(s.passo==="tiro"){ const vicino=vivi.find(m=>Math.abs(m.x-h.x)+Math.abs(m.y-h.y)===1); az=vicino&&!s.agito?["attacca",vicino.id]:["tira"]; }
  else if(s.passo==="muovi"){ const d=bfs(M,s,h,bers), passi=MT.passi(s); let best=[h.x,h.y], bd=d[h.y*M.W+h.x]; const vis=new Map([[h.x+","+h.y,0]]), q=[[h.x,h.y]];
    for(let i=0;i<q.length;i++){ const [x,y]=q[i], k=vis.get(x+","+y); if(k>=passi) continue; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const a=x+dx,b=y+dy, kk2=a+","+b; if(vis.has(kk2)||!M.g[b]||!".,D".includes(M.g[b][a])) continue; if(s.mostri.some(m=>m.x===a&&m.y===b)) continue; vis.set(kk2,k+1); q.push([a,b]); const occ=s.eroi.some((e,j)=>j!==s.turno&&e.pv>0&&e.x===a&&e.y===b); if(!occ&&d[b*M.W+a]>=1&&d[b*M.W+a]<bd){ bd=d[b*M.W+a]; best=[a,b]; } } }
    az=["muovi",best[0],best[1]]; mosse++; }
  else { const vicino=vivi.find(m=>Math.abs(m.x-h.x)+Math.abs(m.y-h.y)===1); az=vicino&&!s.agito?["attacca",vicino.id]:["fine"]; }
  const r=await J("/arena/azione",{id,kk:mio,rev,az}); if(az[0]==="attacca"&&r.ok) colpi++; if(!r.ok){ if(az[0]==="muovi"){ const r2=await J("/arena/azione",{id,kk:mio,rev,az:["muovi",h.x,h.y]}); if(!r2.ok){ errori.push("muovi rifiutato "+JSON.stringify(r2).slice(0,80)); break; } } else if(az[0]==="attacca"){ const r2=await J("/arena/azione",{id,kk:mio,rev,az:s.passo==="tiro"?["tira"]:["fine"]}); if(!r2.ok){ errori.push("dopo attacco rifiutato "+s.passo+" "+JSON.stringify(r2).slice(0,80)); break; } } else { errori.push(az.join(" ")+" rifiutato a "+s.passo+" "+JSON.stringify(r).slice(0,90)); break; } } }
va=await vedi(KA); vb=await vedi(KB);
console.log("azioni",n,"mosse",mosse,"attacchi",colpi,"cambi di squadra",scambi,"errori",errori);
console.log("fine: A fase",va.s.fase,"vince",va.s.arena.vince,"io",va.s.arena.io,"| B fase",vb.s.fase,"io",vb.s.arena.io,"| vita A",va.s.eroi.map(h=>h.pv).join(","),"vita B",vb.s.eroi.map(h=>h.pv).join(","),"| giri",va.s.giri);
console.log("diario di B (ultimi):",vb.s.log.slice(-4).map(e=>e.t+(e.k?":"+e.k:"")).join(" "),"| diario di A:",va.s.log.slice(-4).map(e=>e.t+(e.k?":"+e.k:"")).join(" "));
