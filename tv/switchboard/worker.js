// Remembers which TV slides are switched on. Runs on Cloudflare Workers.
//   GET  /  -> {"holiday":false,"cases":true,...}   (read by the TV and the phone page)
//   POST /  {"name":"holiday","on":false}           (phone page only: needs the private key)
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
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: HEADERS });
    const board = env.BOARD.get(env.BOARD.idFromName('tv'));
    if (req.method === 'GET') return reply(await board.all());
    if (req.method !== 'POST') return reply({ error: 'method' }, 405);
    if (!env.KEY || !await same(req.headers.get('Authorization') || '', 'Bearer ' + env.KEY)) return reply({ error: 'key' }, 403);
    let b;
    try { b = await req.json(); } catch (e) { return reply({ error: 'body' }, 400); }
    if (!b || !NAME.test(b.name) || typeof b.on !== 'boolean') return reply({ error: 'body' }, 400);
    const state = await board.set(b.name, b.on);
    return state ? reply(state) : reply({ error: 'full' }, 400);
  },
};
