const B="http://localhost:8799", kk=(process.argv[2]||"c").repeat(64); const J=async(p,b)=>{ const r=await fetch(B+p,b?{method:"POST",body:JSON.stringify(b)}:{}); return [await r.json(), +r.headers.get("x-ms")]; };
const [r0]=await J("/"); console.log(JSON.stringify(r0)); const w=r0.settimana;
let [d,ms]=await J("/gara/entra",{kk,w,nome:"Lupi",chi:"Andrea",posti:[null,null,null,"Andrea"]}); console.log("entra",d.ok,d.rev,"ms",ms,"errore",d.errore||"");
// tutti i posti al computer tranne... nessuno: 'chi' finisce al posto 0. Lo gioco io con cpu? il posto 0 e' umano: lo muovo a mano con tira/fine.
let s=JSON.parse(d.s), rev=d.rev, n=0, max=0, tot=0, no=0; console.log("fase",s.fase,"posti",JSON.stringify(s.posti),"liv",s.livello,"seq",s.seq,"log",s.log.map(e=>e.t+":"+e.q).join(","));
while((s.fase==="gioco"||s.fase==="sconfitta")&&n<1500){ let az; if(s.fase==="sconfitta") az=["riprova"]; else if(s.turno<4&&s.posti[s.turno].g){ const h=s.eroi[s.turno]; az=s.passo==="tiro"?["tira"]:s.passo==="muovi"?["muovi",h.x,h.y]:["fine"]; if(no>0) az=["fine"]; } else az=["cpu"];
  const [x,m]=await J("/gara/azione",{kk,w,rev,az}); tot+=m; if(m>max) max=m; n++; if(x.s){ s=JSON.parse(x.s); rev=x.rev; } if(!x.ok){ no++; if(no>5){ console.log("troppi no",JSON.stringify(x).slice(0,200),az,s.passo,s.turno); break; } } else no=0; }
console.log("azioni",n,"fase",s.fase,"sfida",JSON.stringify(s.sfida),"ms medio",(tot/n).toFixed(2),"max",max);
console.log("classifica",JSON.stringify((await J("/gara/classifica?w="+w+"&kk="+kk))[0]));
console.log("azione vietata:",JSON.stringify((await J("/gara/azione",{kk,w,rev,az:["admin","x"]}))[0]).slice(0,120));
console.log("rev vecchia:",JSON.stringify((await J("/gara/azione",{kk,w,rev:1,az:["tira"]}))[0]).slice(0,60));
console.log("stato senza novita':",JSON.stringify((await J("/gara/stato?kk="+kk+"&w="+w+"&rev="+rev))[0]));
