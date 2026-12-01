// Prepara in anticipo le sfide settimanali (mappa e stato iniziale, uguali per tutti). Si esegue a ogni pubblicazione dell'arbitro.
// Uso: node genera.mjs [settimane] [file]
import { Motore, MAPPE, BIOMI, VERSIONE } from "./motore.js";
import { writeFileSync } from "node:fs";
const ora=Math.floor((Date.now()/86400000+3)/7), N=+(process.argv[2]||60), righe=[""];
const vero=Math.random;
for(let w=ora-1;w<ora-1+N;w++){ let z=(Math.imul(w,2246822519)^0x9e3779b9)>>>0; Math.random=()=>{ z=(z*1664525+1013904223)>>>0; return z/4294967296; };
  for(const q in MAPPE) delete MAPPE[q];
  const s=Motore.nuovo("",""); s.posti=[{g:null},{g:null},{g:null},{g:null}]; Motore.sfida(s,w,"?"); s.log.forEach(e=>{ e.o=0; });
  const k=Object.keys(MAPPE)[0], M=MAPPE[k], m=Object.assign({},M);
  m.g=M.g.map(r=>Array.isArray(r)?r.join(""):r); m.stanzaDi=Array.from(M.stanzaDi,v=>String.fromCharCode(66+v)).join(""); m.bio=Object.keys(BIOMI).find(q=>BIOMI[q]===M.bio); m.chiusi=null;
  righe.push(w+"\t"+JSON.stringify({k,m,s})); }
Math.random=vero; righe.push("");
const t=righe.join("\n"); writeFileSync(process.argv[3]||"sfide.txt",t); console.log("motore",VERSIONE,"· settimane",N,"da",ora-1,"· KB",(t.length/1024).toFixed(0));
