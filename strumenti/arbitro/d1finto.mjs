// Finto D1 sopra SQLite in memoria, per provare l'arbitro in locale con Node.
import { DatabaseSync } from "node:sqlite";
export function d1() { const db = new DatabaseSync(":memory:");
  const st = sql => { const o = { a: [], bind(...a) { o.a = a; return o; }, async run() { const r = db.prepare(sql).run(...o.a); return { meta: { changes: Number(r.changes) } }; }, async first() { return db.prepare(sql).get(...o.a) || null; }, async all() { return { results: db.prepare(sql).all(...o.a) }; }, _sync() { db.prepare(sql).run(...o.a); } }; return o; };
  return { prepare: st, async batch(l) { for (const s of l) s._sync(); } }; }
