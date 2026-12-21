// Cloudflare Workers entry point (free plan). Not deployed yet.
//   fetch     -> the web API (app.js)
//   scheduled -> the every-minute RepairDesk check (notifier.js)
//
// Secrets (set with `wrangler secret put`, never in code or GitHub):
//   REPAIRDESK_API_KEY, SESSION_SECRET, EMAIL_API_KEY, VAPID_PRIVATE_KEY
// Plain settings (wrangler.toml [vars]):
//   REPAIRDESK_MODE ("fake" until Step 1 is approved), APP_URL, VAPID_PUBLIC_KEY,
//   EMAIL_FROM, DAILY_SUMMARY_TO, ALLOWED_ORIGINS, PHONE_NAME_LOOKUP

import { createApp } from './app.js';
import { runPoll } from './notifier.js';
import { SqlStore } from './store.js';
import { FakeRepairDesk } from './repairdesk/fake.js';
import { RepairDeskClient } from './repairdesk/client.js';
import { HttpEmail, OutboxEmail } from './email.js';

function build(env) {
  if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) throw new Error('SESSION_SECRET missing or too short');
  const live = env.REPAIRDESK_MODE === 'live';
  return {
    mode: live ? 'live' : 'fake',
    rd: live ? new RepairDeskClient({ apiKey: env.REPAIRDESK_API_KEY, baseUrl: env.REPAIRDESK_BASE_URL }) : new FakeRepairDesk(),
    store: new SqlStore(env.DB),
    secret: env.SESSION_SECRET,
    email: env.EMAIL_API_KEY ? new HttpEmail({ apiKey: env.EMAIL_API_KEY, from: env.EMAIL_FROM }) : new OutboxEmail(),
    vapid: env.VAPID_PRIVATE_KEY ? { publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY, subject: 'mailto:info@phoneelectrik.com' } : null,
    appUrl: env.APP_URL || 'https://app.phoneelectrik.com',
    summaryTo: env.DAILY_SUMMARY_TO || '',
    allowedOrigins: String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean),
    options: { phoneNameLookup: env.PHONE_NAME_LOOKUP === 'on' },
    log: (m) => console.log(m),
  };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS ? env.ASSETS.fetch(req) : new Response('Not found', { status: 404 });
    return createApp(build(env))(req);
  },
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runPoll(build(env)).then((r) => {
      if (r.errors.length) console.log('poll errors', JSON.stringify(r.errors));
    }));
  },
};
