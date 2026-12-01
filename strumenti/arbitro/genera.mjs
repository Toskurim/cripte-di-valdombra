// Prepara in anticipo le sfide settimanali (mappa e stato iniziale, uguali per tutti). Si esegue a ogni pubblicazione dell'arbitro.
// Uso: node genera.mjs [settimane] [file]
import { Motore, MAPPE, BIOMI, VERSIONE, Arena, camminabile, DIR } from "./motore.js";
import { writeFileSync } from "node:fs";
const ora=Math.floor((Date.now()/86400000+3)/7), N=+(process.argv[2]||60), righe=[""];
const vero=Math.random;
for(let w=ora-1;w<ora-1+N;w++){ let z=(Math.imul(w,2246822519)^0x9e3779b9)>>>0; Math.random=()=>{ z=(z*1664525+1013904223)>>>0; return z/4294967296; };
  for(const q in MAPPE) delete MAPPE[q];
  const s=Motore.nuovo("",""); s.posti=[{g:null},{g:null},{g:null},{g:null}]; Motore.sfida(s,w,"?"); s.log.forEach(e=>{ e.o=0; });
  const k=Object.keys(MAPPE)[0], M=MAPPE[k], m=Object.assign({},M);
  m.g=M.g.map(r=>Array.isArray(r)?r.join(""):r); m.stanzaDi=Array.from(M.stanzaDi,v=>String.fromCharCode(66+v)).join(""); m.bio=Object.keys(BIOMI).find(q=>BIOMI[q]===M.bio); m.chiusi=null;
  righe.push(w+"\t"+JSON.stringify({k,m,s})); }
// ---------- arene: stesse mappe del gioco, niente mostri, due squadre identiche ai due capi della mappa, tutto in vista ----------
const NA=+(process.argv[4]||16), ar=[""];
for(let k=0;k<NA;k++){ const w=7000+k*37; let z=(Math.imul(w,2246822519)^0x51ed270b)>>>0; Math.random=()=>{ z=(z*1664525+1013904223)>>>0; return z/4294967296; };
  for(const q in MAPPE) delete MAPPE[q];
  const s=Motore.nuovo("",""); s.posti=[{g:null},{g:null},{g:null},{g:null}]; Motore.sfida(s,w,"?");
  const kM=Object.keys(MAPPE)[0], M=MAPPE[kM], W=M.W, H=M.H, h0=s.eroi[0];
  // distanze a passi dalla partenza della prima squadra
  const dist=new Int32Array(W*H).fill(-1); dist[h0.y*W+h0.x]=0; const coda=[[h0.x,h0.y]]; for(let i=0;i<coda.length;i++){ const [x,y]=coda[i]; for(const [dx,dy] of DIR){ const a=x+dx,b=y+dy; if(dist[b*W+a]<0&&camminabile(M,a,b)){ dist[b*W+a]=dist[y*W+x]+1; coda.push([a,b]); } } }
  s.mostri=[]; s.terra=null; s.pozze=null; s.trappole=[]; s.frammenti=[]; s.cose=s.cose.filter(o=>o.k==="poz"); s.chiusi=null; s.chiusiK=null; s.mec=null; s.uscire=null; s.obiettivo="arena"; s.sfida={w:0,r:0}; s.zaino.chiave=false;
  const occ=(x,y)=>s.cose.some(o=>o.x===x&&o.y===y)||(M.uscita&&M.uscita.x===x&&M.uscita.y===y);
  // la seconda squadra parte nella stanza piu' lontana, su quattro caselle libere vicine tra loro
  // non la piu' lontana in assoluto (ci vorrebbero dieci turni per incontrarsi): quella piu' vicina a 40 passi
  let lontana=null, dm=-1; for(const r of M.stanze){ const d=dist[r.cy*W+r.cx]; if(d>=26&&M.g[r.cy]&&camminabile(M,r.cx,r.cy)&&(lontana===null||Math.abs(d-40)<Math.abs(dm-40))){ dm=d; lontana=r; } }
  if(!lontana){ console.log("arena",k,"scartata: nessuna stanza adatta"); continue; }
  const posti=[]; for(let rag=0;rag<6&&posti.length<4;rag++) for(let dy=-rag;dy<=rag&&posti.length<4;dy++) for(let dx=-rag;dx<=rag&&posti.length<4;dx++){ if(Math.max(Math.abs(dx),Math.abs(dy))!==rag) continue; const x=lontana.cx+dx,y=lontana.cy+dy; if(M.g[y]&&M.g[y][x]==="."&&dist[y*W+x]>=0&&!occ(x,y)&&!posti.some(p=>p[0]===x&&p[1]===y)) posti.push([x,y]); }
  if(posti.length<4){ console.log("arena",k,"scartata (distanza",dm,")"); continue; }
  const liv=s.log.filter(e=>e.t==="liv").pop(); liv.o=0; liv.q=1; s.log=[liv]; s.seq=1; s.visto="1".repeat(W*H); s.giri=0; s.turno=0; s.passo="tiro"; s.agito=false; s.dadi=null; s.marcia=0;
  const B=JSON.parse(JSON.stringify(s.eroi)); B.forEach((h,j)=>{ h.x=posti[j][0]; h.y=posti[j][1]; });
  s.riv={eroi:B,zaino:JSON.parse(JSON.stringify(s.zaino)),posti:null,log:[JSON.parse(JSON.stringify(liv))],seq:1,st:JSON.parse(JSON.stringify(s.st||null)),stT:JSON.parse(JSON.stringify(s.stT||null))};
  s.sq=0; s.mostri=Arena.viste(B); s.arena={nomi:["",""],vince:null,dist:dm};
  const m=Object.assign({},M); m.g=M.g.map(r=>Array.isArray(r)?r.join(""):r); m.stanzaDi=Array.from(M.stanzaDi,v=>String.fromCharCode(66+v)).join(""); m.bio=Object.keys(BIOMI).find(q=>BIOMI[q]===M.bio); m.chiusi=null;
  ar.push((ar.length-1)+"\t"+JSON.stringify({k:kM,m,s})); }
Math.random=vero; ar.push(""); writeFileSync("arene.txt",ar.join("\n")); console.log("arene",ar.length-2);
righe.push("");
const t=righe.join("\n"); writeFileSync(process.argv[3]||"sfide.txt",t); console.log("motore",VERSIONE,"· settimane",N,"da",ora-1,"· KB",(t.length/1024).toFixed(0));
