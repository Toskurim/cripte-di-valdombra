// Arbitro in locale per le prove: node server.mjs [porta]
import http from "node:http"; import { readFileSync, writeFileSync } from "node:fs"; import { d1 } from "./d1finto.mjs";
// il modulo di testo: Node non lo importa da solo, quindi ne faccio una copia .mjs
writeFileSync("./_sfide.mjs", "export default " + JSON.stringify(readFileSync("./sfide.txt", "utf8")) + ";");
writeFileSync("./_arene.mjs", "export default " + JSON.stringify(readFileSync("./arene.txt", "utf8")) + ";");
writeFileSync("./_worker.mjs", readFileSync("./worker.js", "utf8").replace('"./sfide.txt"', '"./_sfide.mjs"').replace('"./arene.txt"', '"./_arene.mjs"'));
const W = (await import("./_worker.mjs")).default, env = { DB: d1() }, porta = +(process.argv[2] || 8799);
http.createServer(async (rq, rs) => { const corpo = []; for await (const c of rq) corpo.push(c); const t0 = performance.now();
  const r = await W.fetch(new Request("http://localhost:" + porta + rq.url, { method: rq.method, headers: rq.headers, body: ["GET", "HEAD", "OPTIONS"].includes(rq.method) ? undefined : Buffer.concat(corpo) }), env);
  const h = {}; r.headers.forEach((v, k) => h[k] = v); h["x-ms"] = (performance.now() - t0).toFixed(1); rs.writeHead(r.status, h); rs.end(Buffer.from(await r.arrayBuffer())); }).listen(porta, () => console.log("arbitro locale su", porta));
