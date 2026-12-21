import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createApp } from '../src/app.js';
import { MemoryStore } from '../src/store.js';
import { FakeRepairDesk, sampleData } from '../src/repairdesk/fake.js';
import { OutboxEmail } from '../src/email.js';

// Tuesday Dec 22, 2026, 10:00 AM in Torrance (shop open).
export const TUE_10AM = Date.parse('2026-12-22T18:00:00Z');
export const HOUR = 3600 * 1000;
export const DAY = 24 * HOUR;

export function setup({ now = TUE_10AM, options = {} } = {}) {
  const rd = new FakeRepairDesk(sampleData(now));
  const store = new MemoryStore();
  const email = new OutboxEmail();
  const deps = { mode: 'fake', rd, store, email, secret: 'test-secret-'.padEnd(40, 'x'), appUrl: 'https://app.example', summaryTo: 'info@phoneelectrik.com', options };
  const app = createApp(deps);
  const call = (method, path, body, token, ip = '1.2.3.4') =>
    app(new Request('https://app.example' + path, {
      method,
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip, ...(token ? { authorization: 'Bearer ' + token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })).then(async (r) => ({ status: r.status, body: await r.json(), raw: r }));
  return { rd, store, email, deps, app, call };
}

// Cloudflare D1 look-alike on top of Node's built-in SQLite, to test SqlStore.
export function fakeD1() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  return {
    prepare(sql) {
      let args = [];
      const st = db.prepare(sql);
      return {
        bind(...a) { args = a; return this; },
        async first() { return st.get(...args) ?? null; },
        async all() { return { results: st.all(...args) }; },
        async run() { st.run(...args); return { success: true }; },
      };
    },
  };
}
