import { d1 } from "./d1finto.mjs"; const W=(await import("./_worker.mjs")).default, env={DB:d1()};
const J=async(p,b)=>(await W.fetch(new Request("http://x"+p,b?{method:"POST",body:JSON.stringify(b)}:{}),env)).json();
const w=(await J("/")).settimana;
for(const [kk,nome] of [["e".repeat(64),"Andrea"],["f".repeat(64),"Pippo"]]){
  let d=await J("/gara/entra",{kk,w,nome:"P",chi:nome,posti:[null,null,null,nome]}); let s=JSON.parse(d.s), rev=d.rev;
  // porto la partita a un passo dalla vittoria: resta solo il boss, quasi morto, accanto al guerriero
  const boss=s.mostri.find(m=>m.capo)||s.mostri[0]; s.mostri=[boss]; boss.pv=1; const h=s.eroi[0]; boss.x=h.x+1; boss.y=h.y; s.turno=0; s.passo="tiro"; s.visto="1".repeat(s.visto.length); if(nome==="Pippo") s.giri=9;
  env.DB.prepare("UPDATE gara SET s=? WHERE kk=?").bind(JSON.stringify(s),kk)._sync();
  for(let n=0;n<60&&s.fase==="gioco";n++){ const az=s.turno<4&&s.posti[s.turno].g?(s.passo==="tiro"?["tira"]:s.passo==="muovi"?["muovi",s.eroi[s.turno].x,s.eroi[s.turno].y]:["fine"]):["cpu"]; const x=await J("/gara/azione",{kk,w,rev,az}); if(x.s){ s=JSON.parse(x.s); rev=x.rev; } }
  console.log(nome,"fase",s.fase,"punti",s.sfida&&s.sfida.p,"giri",s.sfida&&s.sfida.giri); }
console.log(JSON.stringify(await J("/gara/classifica?w="+w+"&kk="+"f".repeat(64))));
// rigioca: nuova partita, il punteggio migliore resta
const d2=await J("/gara/entra",{kk:"e".repeat(64),w,nome:"P",chi:"Andrea",posti:[null,null,null,"Andrea"],nuova:1}); console.log("nuova:",d2.ok,"fase",JSON.parse(d2.s).fase,"r",JSON.parse(d2.s).sfida.r,"seq",JSON.parse(d2.s).seq);
console.log("settimana sbagliata:",JSON.stringify(await J("/gara/entra",{kk:"e".repeat(64),w:w+1,nome:"P",chi:"A",posti:[]})));
