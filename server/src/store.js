// Where the server remembers things: sign-in codes, rate limits, which
// customers were already notified, push subscriptions.
// It never stores RepairDesk data beyond ticket ids, statuses and times.
//
// MemoryStore: for tests and local development.
// SqlStore: for Cloudflare D1 (free plan), see schema.sql.

export class MemoryStore {
  constructor(now = () => Date.now()) { this.m = new Map(); this.now = now; }
  async get(key) {
    const e = this.m.get(key);
    if (!e) return null;
    if (e.exp && e.exp <= this.now()) { this.m.delete(key); return null; }
    return structuredClone(e.v);
  }
  async put(key, value, ttlMs) { this.m.set(key, { v: structuredClone(value), exp: ttlMs ? this.now() + ttlMs : 0 }); }
  async delete(key) { this.m.delete(key); }
  async list(prefix) {
    const out = [];
    for (const k of [...this.m.keys()].sort()) {
      if (!k.startsWith(prefix)) continue;
      const v = await this.get(k);
      if (v !== null) out.push({ key: k, value: v });
    }
    return out;
  }
  // Atomic-enough counter for rate limits.
  async incr(key, ttlMs) {
    const cur = await this.get(key);
    const e = this.m.get(key);
    const n = (cur || 0) + 1;
    this.m.set(key, { v: n, exp: e?.exp || this.now() + ttlMs });
    return n;
  }
}

// Works with Cloudflare D1, or any object with the same prepare/bind/first/all/run API.
export class SqlStore {
  constructor(db, now = () => Date.now()) { this.db = db; this.now = now; }
  async get(key) {
    const r = await this.db.prepare('SELECT v, exp FROM kv WHERE k = ?').bind(key).first();
    if (!r) return null;
    if (r.exp && r.exp <= this.now()) { await this.delete(key); return null; }
    return JSON.parse(r.v);
  }
  async put(key, value, ttlMs) {
    const exp = ttlMs ? this.now() + ttlMs : 0;
    await this.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, exp = excluded.exp')
      .bind(key, JSON.stringify(value), exp).run();
  }
  async delete(key) { await this.db.prepare('DELETE FROM kv WHERE k = ?').bind(key).run(); }
  async list(prefix) {
    const { results } = await this.db.prepare("SELECT k, v, exp FROM kv WHERE k >= ? AND k < ? ORDER BY k")
      .bind(prefix, prefix + '\uffff').all();
    const now = this.now();
    return results.filter((r) => !r.exp || r.exp > now).map((r) => ({ key: r.k, value: JSON.parse(r.v) }));
  }
  async incr(key, ttlMs) {
    const now = this.now();
    const r = await this.db.prepare(
      `INSERT INTO kv (k, v, exp) VALUES (?, '1', ?)
       ON CONFLICT(k) DO UPDATE SET
         v = CASE WHEN kv.exp > 0 AND kv.exp <= ? THEN '1' ELSE CAST(CAST(kv.v AS INTEGER) + 1 AS TEXT) END,
         exp = CASE WHEN kv.exp > 0 AND kv.exp <= ? THEN excluded.exp ELSE kv.exp END
       RETURNING v`).bind(key, now + ttlMs, now, now).first();
    return Number(JSON.parse(r.v));
  }
  async cleanup() { await this.db.prepare('DELETE FROM kv WHERE exp > 0 AND exp <= ?').bind(this.now()).run(); }
}
