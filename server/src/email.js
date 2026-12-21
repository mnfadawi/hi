// Sending email.
//
// OutboxEmail: keeps emails in a list instead of sending (tests and local preview).
// HttpEmail:   sends through an email service's web API. Which free service
//              (for example Resend's free plan) is chosen in the email step,
//              with the owner's OK. Not active until then.

export class OutboxEmail {
  constructor() { this.sent = []; }
  async send(msg) { this.sent.push(structuredClone(msg)); return { ok: true, id: 'outbox-' + this.sent.length }; }
}

export class HttpEmail {
  constructor({ apiKey, from, url = 'https://api.resend.com/emails', fetchImpl = fetch }) {
    if (!apiKey) throw new Error('Email service key is missing (set it as a secret).');
    this.apiKey = apiKey; this.from = from; this.url = url; this.fetch = fetchImpl;
  }
  async send({ to, subject, html, text, replyTo }) {
    const res = await this.fetch(this.url, {
      method: 'POST',
      headers: { authorization: `Bearer ${this.apiKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: this.from, to: [to], subject, html, text, reply_to: replyTo }),
    });
    if (!res.ok) throw new Error(`Email service answered ${res.status}`);
    return { ok: true };
  }
}
