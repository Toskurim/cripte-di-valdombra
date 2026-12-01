// la strada scelta a mano passa dall'arbitro: quelle valide accettate, quelle truccate rifiutate
import { readFileSync, writeFileSync } from "node:fs"; import { d1 } from "./d1finto.mjs"; import { Motore as MT, mappaDi, camminabile } from "./motore.js";
writeFileSync("./_sfide.mjs","export default "+JSON.stringify(readFileSync("./sfide.txt","utf8"))+";"); writeFileSync("./_arene.mjs","export default "+JSON.stringify(readFileSync("./arene.txt","utf8"))+";");
writeFileSync("./_worker.mjs",readFileSync("./worker.js","utf8").replace('"./sfide.txt"','"./_sfide.mjs"').replace('"./arene.txt"','"./_arene.mjs"'));
const W=(await import("./_worker.mjs")).default, env={DB:d1()};
const J=async(p,b)=>{ const r=await W.fetch(new Request("http://x"+p,b?{method:"POST",body:JSON.stringify(b)}:{}),env); return r.json(); };
const KA="a".repeat(64), KB="b".repeat(64); const a=await J("/arena/apri",{kk:KA,nome:"A",chi:"A",posti:["A",null,null,null],pub:0}); await J("/arena/apri",{kk:KB,nome:"B",chi:"B",posti:[],cod:a.cod}); const id=a.id;
let x=await J("/arena/stato?id="+id+"&kk="+KA+"&rev=0"); let r=await J("/arena/azione",{id,kk:KA,rev:x.rev,az:["tira"]}); let s=JSON.parse(r.s), rev=r.rev; const h=s.eroi[s.turno], M=mappaDi(s), tot=MT.passi(s);
const lib=(x,y)=>camminabile(M,x,y)&&!s.mostri.some(m=>m.x===x&&m.y===y);
// serpentina valida
let best=[]; const dfs=(x,y,p,vis,n)=>{ if(n.c++>3000) return; if(p.length>best.length&&!s.eroi.some((e,j)=>j!==s.turno&&e.x===x&&e.y===y)) best=p.slice(); if(p.length>=Math.min(tot,6)) return; for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){ const A=x+dx,B=y+dy,k=A+","+B; if(vis.has(k)||!lib(A,B)) continue; vis.add(k); p.push([A,B]); dfs(A,B,p,vis,n); p.pop(); vis.delete(k); } }; dfs(h.x,h.y,[],new Set([h.x+","+h.y]),{c:0});
const u=best[best.length-1], prova=async(nome,az)=>{ const q=await J("/arena/azione",{id,kk:KA,rev,az}); console.log((q.ok?"ACCETTATA":"rifiutata"),"·",nome); return q; };
console.log("passi",tot,"strada",best.length);
await prova("strada con un salto di due caselle",["muovi",u[0],u[1],[best[0],best[best.length-1]].slice(0,best.length>2?2:1).concat(best.length>2?[]:[[u[0]+2,u[1]]])]);
await prova("strada più lunga dei passi",["muovi",u[0],u[1],Array.from({length:tot+3},(_,i)=>best[i%best.length])]);
await prova("strada che ripassa sulla stessa casella",["muovi",best[0][0],best[0][1],[best[0],[h.x,h.y],best[0]]]);
await prova("strada che finisce altrove",["muovi",u[0],u[1],best.slice(0,-1)]);
await prova("strada non valida (testo)",["muovi",u[0],u[1],"ciao"]);
await prova("strada con numeri non interi",["muovi",u[0],u[1],best.map(c=>[c[0]+.5,c[1]])]);
{ let muro=null; for(const c of best){ for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const A=c[0]+dx,B=c[1]+dy; if(!camminabile(M,A,B)){ muro=[best.slice(0,best.indexOf(c)+1),[A,B]]; break; } } if(muro) break; }
  if(muro) await prova("strada che entra in un muro",["muovi",muro[1][0],muro[1][1],muro[0].concat([muro[1]])]); else console.log("(nessun muro vicino: prova saltata)"); }
{ const m=s.mostri[0]; await prova("strada lontana dall'eroe (accanto a un rivale)",["muovi",m.x+1,m.y,[[m.x+1,m.y]]]); }
const ok=await prova("strada valida a serpentina",["muovi",u[0],u[1],best]); const s2=JSON.parse(ok.s), ev=s2.log.filter(e=>e.t==="muovi").slice(-1)[0];
console.log("percorso registrato uguale a quello chiesto:",JSON.stringify(ev.via.slice(1))===JSON.stringify(best),"| eroe arrivato:",s2.eroi[0].x===u[0]&&s2.eroi[0].y===u[1]);
