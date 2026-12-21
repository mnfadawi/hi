// Wording for emails and push notifications. Matches the approved preview.

import { SHOP } from './config.js';
import { pickupLine, hoursText, shopLocal } from './hours.js';
import { escapeHtml as e, money } from './util.js';
import { isPaid } from './views.js';

const phoneIsWithUs = (t) =>
  (t.checkin?.answers || []).some(([q, a]) => /is this phone on the device/i.test(q) && /^yes$/i.test(String(a).trim()));

function balance(t) {
  if (isPaid(t)) return 0;
  const total = (t.items || []).reduce((a, b) => a + Number(b.price || 0), 0);
  return Math.max(0, Math.round((total - Number(t.amountPaid || 0)) * 100) / 100);
}

function layout({ appUrl, preheader, heading, bodyHtml }) {
  const btn = (href, label, primary) =>
    `<a href="${e(href)}" style="display:block;text-align:center;padding:14px 16px;margin:8px 0;border-radius:12px;font-weight:700;font-size:16px;text-decoration:none;${primary ? 'background:#F26522;color:#ffffff' : 'background:#ffffff;color:#111111;border:1.5px solid #dddddd'}">${e(label)}</a>`;
  return `<!DOCTYPE html><html><body style="margin:0;background:#f4f4f4;font-family:'Segoe UI',system-ui,-apple-system,Arial,sans-serif;color:#111111">
<span style="display:none;max-height:0;overflow:hidden">${e(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:#000000;text-align:center"><img src="${e(appUrl)}/assets/banner.png" alt="Phone ElectriK" width="240" style="display:inline-block;width:240px;max-width:100%"></td></tr>
<tr><td style="padding:20px 18px;font-size:15px;line-height:1.5">
<h1 style="margin:0 0 12px;font-size:22px;line-height:1.2">${e(heading)}</h1>
${bodyHtml}
${btn(appUrl + '/#check', 'Check status', true)}
${btn(SHOP.mapsUrl, 'Directions', false)}
<p style="margin:12px 0 0">Questions? Call or text us at ${e(SHOP.phoneDisplay)}.</p>
<p style="margin:12px 0 0">Thank you,<br>${e(SHOP.name)}</p>
</td></tr>
<tr><td style="padding:12px 18px;border-top:1px solid #eeeeee;font-size:12px;color:#777777">You got this email because you checked in a device at ${e(SHOP.name)}, ${e(SHOP.address)}. 90-day warranty on replaced parts. Devices left more than 30 days may no longer be held.</td></tr>
</table></td></tr></table></body></html>`;
}

// kind: 'ready' | 'reminder'
export function readyMessage({ kind, customer, ticket, appUrl, now = new Date() }) {
  const dev = ticket.device;
  const reminder = kind === 'reminder';
  const withUs = phoneIsWithUs(ticket);
  const subject = reminder ? `Reminder: your ${dev} is ready` : `Your ${dev} is ready!`;
  const pickup = `${pickupLine(now)}`;
  const bal = balance(ticket);
  const payLine = bal === 0
    ? '<b>Payment:</b> <span style="color:#1b7a3a;font-weight:700">&#10003; Paid</span> · Balance due: $0.00'
    : `<b>Balance due:</b> ${money(bal)}`;
  const intro = reminder ? 'Just a reminder: your' : 'Good news! Your';
  const withUsLine = withUs ? ' Since your phone is with us, we sent this to your email.' : '';
  const bodyHtml = `<p style="margin:0 0 10px">Hi ${e(customer.firstName)},</p>
<p style="margin:0 0 10px">${intro} <b>${e(dev)}</b> (${e(ticket.repair)}, ticket ${e(ticket.number)}) is ready.${withUsLine}</p>
<p style="margin:0 0 10px">${payLine}<br><b>Hours today:</b> ${e(hoursText(shopLocal(now).day))}<br><b>Address:</b> ${e(SHOP.address)}</p>`;
  const text = [
    `Hi ${customer.firstName},`, '',
    `${intro} ${dev} (${ticket.repair}, ticket ${ticket.number}) is ready.${withUsLine}`, '',
    bal === 0 ? 'Payment: Paid. Balance due: $0.00' : `Balance due: ${money(bal)}`,
    `Hours today: ${hoursText(shopLocal(now).day)}`, `Address: ${SHOP.address}`, '',
    `Check status: ${appUrl}/#check`, `Directions: ${SHOP.mapsUrl}`, '',
    `Questions? Call or text us at ${SHOP.phoneDisplay}.`, '', `Thank you,`, SHOP.name,
  ].join('\n');
  const push = {
    title: subject,
    body: reminder
      ? `It’s been 2 days. Pick it up at 3025 Artesia Blvd STE 101. ${pickup}.`
      : `Pick it up at 3025 Artesia Blvd STE 101, Torrance. ${pickup}.`,
    url: '/#check',
    tag: `ticket-${ticket.number}`,
  };
  return {
    subject, text, push,
    html: layout({ appUrl, preheader: push.body, heading: reminder ? 'Your device is still waiting for you' : 'Your device is ready to pick up', bodyHtml }),
  };
}

export function codeMessage({ code, firstName, appUrl }) {
  const subject = `Your Phone ElectriK sign-in code: ${code}`;
  const bodyHtml = `<p style="margin:0 0 10px">Hi ${e(firstName || 'there')},</p>
<p style="margin:0 0 10px">Your sign-in code is:</p>
<p style="margin:0 0 10px;font-size:32px;font-weight:800;letter-spacing:6px">${e(code)}</p>
<p style="margin:0 0 10px">It expires in 10 minutes. If you didn’t ask for this, you can ignore this email.</p>`;
  return {
    subject,
    text: `Hi ${firstName || 'there'},\n\nYour Phone ElectriK sign-in code is ${code}. It expires in 10 minutes.\nIf you didn’t ask for this, you can ignore this email.`,
    html: layout({ appUrl, preheader: `Your code is ${code}`, heading: 'Your sign-in code', bodyHtml }),
  };
}

// Daily summary to the shop: who was notified, and who could not be reached.
export function summaryMessage({ ymd, entries }) {
  const rows = entries.map((x) => `${x.time}  ${x.kind === 'reminder' ? 'Reminder' : 'Ready'}  ${x.ticket}  ${x.name}  ${x.device}  →  ${x.channels.length ? x.channels.join(' + ') : 'NOT REACHED (no email or app) - please call'}`);
  const notReached = entries.filter((x) => !x.channels.length).length;
  const text = entries.length
    ? `Phone ElectriK — notifications sent ${ymd}\n\n${rows.join('\n')}\n\n${entries.length} total. ${notReached ? notReached + ' customer(s) could not be reached automatically.' : 'Everyone was reached.'}\nStaff can still call or text customers anytime.`
    : `Phone ElectriK — no automatic notifications were sent on ${ymd}.`;
  const html = `<pre style="font:14px/1.5 Menlo,Consolas,monospace;white-space:pre-wrap">${e(text)}</pre>`;
  return { subject: `Daily summary: ${entries.length} customer notification(s) — ${ymd}`, text, html };
}
