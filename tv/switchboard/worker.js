// Remembers which TV slides are switched on. Runs on Cloudflare Workers.
//   GET  /  -> {"holiday":false,"cases":true,...}   (read by the TV and the phone page)
//   POST /  {"name":"holiday","on":false}           (phone page only: needs the private key)
//   POST /scan   counts one scan of the TV's QR code (sent by links.html, no key)
//   GET  /scans  -> {"today":3,"week":20,"total":85}  (phone page only: needs the private key)
// Needs a Durable Object binding called BOARD (class Board) and a secret called KEY.
// A Durable Object, not KV: KV can show old values for a minute, so quick taps got lost.
import { DurableObject } from 'cloudflare:workers';

const NAME = /^[a-z0-9-]{1,40}$/;
const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS });

const day = ago => new Date(Date.now() - ago * 864e5).toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });

async function same(a, b) {
  const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = [await h(a), await h(b)];
  return x.reduce((d, v, i) => d | (v ^ y[i]), 0) === 0;
}

export class Board extends DurableObject {
  async all() { return Object.fromEntries(await this.ctx.storage.list({ limit: 200 })); }
  async set(name, on) {
    const state = await this.all();
    if (!(name in state) && Object.keys(state).length >= 100) return null;
    await this.ctx.storage.put(name, on);
    return { ...state, [name]: on };
  }
  // Scans live in their own Board ("tv-scans"): one number per day, shop time.
  async scan() {
    const n = (await this.ctx.storage.get(day(0))) || 0;
    if (n < 5000) await this.ctx.storage.put(day(0), n + 1);
  }
  async scans() {
    const days = await this.ctx.storage.list(), since = day(6);
    const sum = f => [...days].reduce((t, [d, n]) => t + (f(d) ? n : 0), 0);
    return { today: days.get(day(0)) || 0, week: sum(d => d >= since), total: sum(() => true) };
  }
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: HEADERS });
    const path = new URL(req.url).pathname, scans = env.BOARD.get(env.BOARD.idFromName('tv-scans'));
    if (path === '/scan') {
      if (req.method === 'POST') await scans.scan();
      return new Response(null, { status: 204, headers: HEADERS });
    }
    const board = env.BOARD.get(env.BOARD.idFromName('tv'));
    if (req.method === 'GET' && path !== '/scans') return reply(await board.all());
    if (req.method !== 'POST' && path !== '/scans') return reply({ error: 'method' }, 405);
    if (!env.KEY || !await same(req.headers.get('Authorization') || '', 'Bearer ' + env.KEY)) return reply({ error: 'key' }, 403);
    if (path === '/scans') return reply(await scans.scans());
    let b;
    try { b = await req.json(); } catch (e) { return reply({ error: 'body' }, 400); }
    if (!b || !NAME.test(b.name) || typeof b.on !== 'boolean') return reply({ error: 'body' }, 400);
    const state = await board.set(b.name, b.on);
    return state ? reply(state) : reply({ error: 'full' }, 400);
  },
};
