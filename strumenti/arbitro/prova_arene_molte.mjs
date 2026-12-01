// molte partite d'arena giocate da due programmi "disordinati": mosse sensate + tentativi a caso. Cerca blocchi, errori dell'arbitro, mappe senza passaggio.
import { readFileSync, writeFileSync } from "node:fs"; import { d1 } from "./d1finto.mjs"; import { Motore as MT, mappaDi } from "./motore.js";
writeFileSync("./_sfide.mjs","export default "+JSON.stringify(readFileSync("./sfide.txt","utf8"))+";"); writeFileSync("./_arene.mjs","export default "+JSON.stringify(readFileSync("./arene.txt","utf8"))+";");
writeFileSync("./_worker.mjs",readFileSync("./worker.js","utf8").replace('"./sfide.txt"','"./_sfide.mjs"').replace('"./arene.txt"','"./_arene.mjs"'));
const W=(await import("./_worker.mjs")).default, env={DB:d1()}; let tmax=0, erroriArb=[];
const J=async(p,b)=>{ const t=performance.now(); const r=await W.fetch(new Request("http://x"+p,b?{method:"POST",body:JSON.stringify(b)}:{}),env); const tx=await r.text(); tmax=Math.max(tmax,performance.now()-t); let j; try{ j=JSON.parse(tx); }catch(e){ erroriArb.push(p+" → "+tx.slice(0,120)); j={}; } if(r.status>=500) erroriArb.push(p+" "+r.status+" "+tx.slice(0,120)); return j; };
const N=+process.argv[2]||40; let seme=12345; const rnd=()=>(seme=(seme*1103515245+12345)&0x7fffffff)/0x7fffffff;
const cam=c=>".,DFMN".includes(c);
const esiti={}, livelli={}, problemi=[]; let azTot=0, rifiutiCaso=0, maxStato=0, usi={};
for(let p=0;p<N;p++){
  const KA=("a"+p).padEnd(64,"a"), KB=("b"+p).padEnd(64,"b");
  const a0=await J("/arena/apri",{kk:KA,nome:"Lupi"+p,chi:"A",posti:["A",null,null,null],pub:p%2}); let id=a0.id;
  const b0=await J("/arena/apri",p%2?{kk:KB,nome:"Orsi"+p,chi:"B",posti:[],pub:1}:{kk:KB,nome:"Orsi"+p,chi:"B",posti:[],cod:a0.cod}); if(!b0.ok||(b0.id&&b0.id!==id)){ problemi.push("p"+p+" abbinamento "+JSON.stringify(b0).slice(0,100)); continue; }
  let n=0, fermi=0, fine=false, liv=null, ultimo="";
  for(;n<1500;n++){ const xa=await J("/arena/stato?id="+id+"&kk="+KA+"&rev=0"); if(!xa.s){ problemi.push("p"+p+" stato senza s "+JSON.stringify(xa).slice(0,80)); break; } const sA=JSON.parse(xa.s); liv=sA.livello; maxStato=Math.max(maxStato,xa.s.length); if(sA.fase==="fine"){ fine=true; break; }
    const mio=sA.turno<4?KA:KB, x=mio===KA?xa:await J("/arena/stato?id="+id+"&kk="+KB+"&rev=0"), s=JSON.parse(x.s), rev=x.rev;
    if(s.turno>3){ problemi.push("p"+p+" nessuno ha il turno (az "+n+")"); break; }
    const h=s.eroi[s.turno], M=mappaDi(s), vivi=s.mostri.filter(m=>m.er!=null); if(h.pv<=0){ problemi.push("p"+p+" turno a un eroe a terra"); break; }
    if(n===0){ // la mappa lascia passare? distanza a piedi fra le due squadre
      const d=new Int32Array(M.W*M.H).fill(-1), q=[[h.x,h.y]]; d[h.y*M.W+h.x]=0; for(let i=0;i<q.length;i++){ const [x1,y1]=q[i]; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const a=x1+dx,b=y1+dy; if(M.g[b]&&cam(M.g[b][a])&&d[b*M.W+a]<0){ d[b*M.W+a]=d[y1*M.W+x1]+1; q.push([a,b]); } } }
      const dist=vivi.map(m=>d[m.y*M.W+m.x]); if(dist.some(v=>v<0)) problemi.push("p"+p+" liv "+liv+": squadre NON raggiungibili a piedi "+dist); }
    const bers=vivi.slice().sort((P,Q)=>(Math.abs(P.x-h.x)+Math.abs(P.y-h.y))-(Math.abs(Q.x-h.x)+Math.abs(Q.y-h.y)))[0]; if(!bers){ problemi.push("p"+p+" nessun rivale ma partita aperta"); break; }
    const vicino=vivi.find(m=>Math.abs(m.x-h.x)+Math.abs(m.y-h.y)===1); let az, caso=false;
    if(rnd()<0.22){ caso=true; const t=Math.floor(rnd()*9), qual=vivi[Math.floor(rnd()*vivi.length)];
      az=[["attacca",qual.id],["attacca",qual.id,1],["abilita"],["bevi"],["usa",["bomba","rete","fumo","olio","pozione"][Math.floor(rnd()*5)],qual.id],["rianima",Math.floor(rnd()*4),rnd()<.5],["passa"],["scegliAb",s.turno,Math.floor(rnd()*3),"A"],["muovi",h.x+Math.floor(rnd()*13)-6,h.y+Math.floor(rnd()*13)-6]][t]; }
    else if(s.passo==="tiro") az=vicino&&!s.agito?["attacca",vicino.id]:(!s.agito&&rnd()<.5?["attacca",bers.id]:["tira"]);
    else if(s.passo==="muovi"){ const d=new Int32Array(M.W*M.H).fill(-1), q0=[[bers.x,bers.y]]; d[bers.y*M.W+bers.x]=0; for(let i=0;i<q0.length;i++){ const [x1,y1]=q0[i]; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const a=x1+dx,b=y1+dy; if(M.g[b]&&cam(M.g[b][a])&&d[b*M.W+a]<0){ d[b*M.W+a]=d[y1*M.W+x1]+1; q0.push([a,b]); } } }
      const passi=MT.passi(s); let best=[h.x,h.y], bd=d[h.y*M.W+h.x]; if(bd<0) bd=1e9; const vis=new Map([[h.x+","+h.y,0]]), q=[[h.x,h.y]];
      for(let i=0;i<q.length;i++){ const [x1,y1]=q[i], k=vis.get(x1+","+y1); if(k>=passi) continue; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const a=x1+dx,b=y1+dy,kk=a+","+b; if(vis.has(kk)||!M.g[b]||!cam(M.g[b][a])) continue; if(s.mostri.some(m=>m.x===a&&m.y===b)) continue; vis.set(kk,k+1); q.push([a,b]); const occ=s.eroi.some((e,j)=>j!==s.turno&&e.pv>0&&e.x===a&&e.y===b); if(!occ&&d[b*M.W+a]>=1&&d[b*M.W+a]<bd){ bd=d[b*M.W+a]; best=[a,b]; } } }
      az=["muovi",best[0],best[1]]; }
    else az=vicino&&!s.agito?["attacca",vicino.id]:(!s.agito&&rnd()<.6?["attacca",bers.id]:["fine"]);
    let r=await J("/arena/azione",{id,kk:mio,rev,az}); azTot++;
    if(r.ok){ usi[az[0]]=(usi[az[0]]||0)+1; }
    else { if(caso) rifiutiCaso++; const rip=s.passo==="tiro"?["tira"]:s.passo==="muovi"?["muovi",h.x,h.y]:["fine"]; r=await J("/arena/azione",{id,kk:mio,rev,az:rip}); if(!r.ok){ problemi.push("p"+p+" liv "+liv+": mossa di base rifiutata "+rip.join(" ")+" a passo "+s.passo+" dopo "+az.join(" ")+" → "+JSON.stringify(r).slice(0,100)); break; } usi[rip[0]]=(usi[rip[0]]||0)+1; }
    const firma=r.s?JSON.stringify([JSON.parse(r.s).turno,JSON.parse(r.s).passo,JSON.parse(r.s).eroi.map(e=>[e.x,e.y,e.pv])]):""; }
  livelli[liv]=(livelli[liv]||0)+1;
  if(!fine){ problemi.push("p"+p+" liv "+liv+": NON finita dopo "+n+" azioni"); esiti.aperta=(esiti.aperta||0)+1; }
  else { const va=JSON.parse((await J("/arena/stato?id="+id+"&kk="+KA+"&rev=0")).s), vb=JSON.parse((await J("/arena/stato?id="+id+"&kk="+KB+"&rev=0")).s); const k="vince "+"AB"[va.arena.vince]; esiti[k]=(esiti[k]||0)+1;
    const perd=va.arena.vince===0?vb:va, vinc=va.arena.vince===0?va:vb; if(perd.eroi.some(e=>e.pv>0)) problemi.push("p"+p+" chi perde ha eroi in piedi"); if(!vinc.eroi.some(e=>e.pv>0)) problemi.push("p"+p+" chi vince non ha eroi in piedi");
    if(va.log.slice(-1)[0].t!=="arenafine"||vb.log.slice(-1)[0].t!=="arenafine") problemi.push("p"+p+" manca l'evento di fine"); esiti.azioniMedie=Math.round(((esiti.azioniMedie||0)*p+n)/(p+1)); }
}
console.log("partite",N,"esiti",JSON.stringify(esiti)); console.log("mappe usate (capitolo: volte)",JSON.stringify(livelli),"→",Object.keys(livelli).length,"diverse");
console.log("azioni",azTot,"accettate per tipo",JSON.stringify(usi),"| tentativi a caso rifiutati",rifiutiCaso); console.log("tempo massimo di una risposta ms",tmax.toFixed(1),"| stato più grande KB",(maxStato/1024).toFixed(1));
console.log("errori dell'arbitro",erroriArb.length,erroriArb.slice(0,5)); console.log("PROBLEMI",problemi.length); problemi.slice(0,25).forEach(x=>console.log("  ",x));
