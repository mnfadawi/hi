/* =====================================================================
   SECURE CHECKOUT (runs on Cloudflare, never in the customer's browser)

   The website sends only product ids and quantities. This code looks up
   the real prices, applies the deals, and asks Square to create a checkout
   page with every item, quantity and discount listed. The customer pays
   on Square, and the order is saved in your Square account.

   Settings (Cloudflare Pages → Settings → Variables and Secrets):
     SQUARE_ACCESS_TOKEN  (secret)   your Square access token
     SQUARE_LOCATION_ID              your Square location id
     SQUARE_ENV                      "production" (real money) or "sandbox" (test)
     SHIPPING_FEE_CENTS              flat shipping fee in cents, e.g. 800 = $8
     SITE_URL                        https://saharabites.com
   ===================================================================== */
import { CATALOG } from "../../shop/catalog.mjs";
import { priceCart } from "../../shop/pricing.mjs";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export function buildSquareRequest(cart, env, idempotencyKey) {
  const currency = CATALOG.currency;
  const site = (env.SITE_URL || "https://saharabites.com").replace(/\/$/, "");
  const discounts = cart.discounts.map((d, i) => ({
    uid: "deal-" + i,
    name: d.name,
    type: "FIXED_AMOUNT",
    amount_money: { amount: d.amount, currency },
    scope: "LINE_ITEM"
  }));
  const line_items = cart.lines.map((l) => {
    const applied = cart.discounts
      .map((d, i) => (d.lineIds.includes(l.id) ? { discount_uid: "deal-" + i } : null))
      .filter(Boolean);
    const item = {
      uid: l.id,
      name: l.name,
      variation_name: l.size,
      quantity: String(l.qty),
      base_price_money: { amount: l.unit, currency },
      note: l.id
    };
    if (applied.length) item.applied_discounts = applied;
    return item;
  });

  const checkout_options = {
    ask_for_shipping_address: true,
    redirect_url: site + "/thank-you/",
    allow_tipping: false,
    accepted_payment_methods: { apple_pay: true, google_pay: true, cash_app_pay: true }
  };
  const fee = parseInt(env.SHIPPING_FEE_CENTS, 10);
  if (fee > 0) checkout_options.shipping_fee = { name: "Shipping", charge: { amount: fee, currency } };

  return {
    idempotency_key: idempotencyKey,
    description: "Sahara Bites website order",
    order: {
      location_id: env.SQUARE_LOCATION_ID,
      source: { name: "saharabites.com" },
      line_items,
      ...(discounts.length ? { discounts } : {})
    },
    checkout_options
  };
}

export async function onRequestPost({ request, env }) {
  if (!env.SQUARE_ACCESS_TOKEN || !env.SQUARE_LOCATION_ID) {
    return json({ error: "Online checkout isn't connected yet." }, 503);
  }
  let body;
  try {
    const text = await request.text();
    if (text.length > 10000) return json({ error: "Cart is too large." }, 413);
    body = JSON.parse(text);
  } catch {
    return json({ error: "Couldn't read the cart." }, 400);
  }

  const cart = priceCart(CATALOG, body && body.items);
  if (cart.errors.length || !cart.lines.length) {
    return json({ error: "Your cart has an item we couldn't find. Please refresh and try again.", details: cart.errors }, 400);
  }

  const base = env.SQUARE_ENV === "sandbox" ? "https://connect.squareupsandbox.com" : "https://connect.squareup.com";
  const payload = buildSquareRequest(cart, env, crypto.randomUUID());
  let res;
  try {
    res = await fetch(base + "/v2/online-checkout/payment-links", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + env.SQUARE_ACCESS_TOKEN,
        "Square-Version": env.SQUARE_VERSION || "2025-01-23",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.log("Could not reach Square:", String(err));
    return json({ error: "Checkout is having trouble right now. Please try again in a minute." }, 502);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.payment_link || !data.payment_link.url) {
    console.log("Square error", res.status, JSON.stringify(data.errors || data));
    return json({ error: "Checkout is having trouble right now. Please try again in a minute." }, 502);
  }
  return json({ url: data.payment_link.url, total: cart.total });
}

export function onRequest() {
  return json({ error: "Use POST." }, 405);
}
