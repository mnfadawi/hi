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
     SITE_URL (optional)             https://saharabites.com (otherwise the current address is used)
   ===================================================================== */
import { CATALOG } from "../../shop/catalog.mjs";
import { priceCart } from "../../shop/pricing.mjs";
import { cleanCustomer } from "../../shop/customer.mjs";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export function buildSquareRequest(cart, env, idempotencyKey, origin, customer) {
  const currency = CATALOG.currency;
  const site = (env.SITE_URL || origin || "https://saharabites.com").replace(/\/$/, "");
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
  if (cart.shipping > 0) checkout_options.shipping_fee = { name: "Shipping", charge: { amount: cart.shipping, currency } };

  const who = customer ? customer.first + " " + customer.last + " · " + customer.phone + " · " + customer.email : "";
  return {
    idempotency_key: idempotencyKey,
    description: "Sahara Bites website order",
    ...(customer ? {
      payment_note: ("Customer: " + who).slice(0, 500),
      pre_populated_data: {
        buyer_email: customer.email,
        buyer_phone_number: customer.phoneE164,
        buyer_address: { first_name: customer.first, last_name: customer.last, country: "US" }
      }
    } : {}),
    order: {
      location_id: env.SQUARE_LOCATION_ID,
      source: { name: "Sahara Bites website" },
      ...(customer ? { metadata: { customer_name: (customer.first + " " + customer.last).slice(0, 255), customer_phone: customer.phone, customer_email: customer.email.slice(0, 255) } } : {}),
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

  const person = cleanCustomer(body && body.customer);
  if (!person.ok) {
    return json({ error: "Please fill in your " + person.errors.join(", ") + ".", missing: person.errors }, 400);
  }

  const base = env.SQUARE_ENV === "sandbox" ? "https://connect.squareupsandbox.com" : "https://connect.squareup.com";
  const payload = buildSquareRequest(cart, env, crypto.randomUUID(), new URL(request.url).origin, person.value);
  const send = (body) => fetch(base + "/v2/online-checkout/payment-links", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + env.SQUARE_ACCESS_TOKEN,
      "Square-Version": env.SQUARE_VERSION || "2025-01-23",
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });
  let res, data;
  try {
    res = await send(payload);
    data = await res.json().catch(() => ({}));
    // Square sometimes refuses a phone or email it can't verify. The customer's
    // details are still saved on the order (note + metadata), so try again
    // without pre-filling Square's page.
    if (!res.ok && payload.pre_populated_data) {
      console.log("Square refused pre-filled details, retrying:", JSON.stringify(data.errors || data));
      delete payload.pre_populated_data;
      payload.idempotency_key = crypto.randomUUID();
      res = await send(payload);
      data = await res.json().catch(() => ({}));
    }
  } catch (err) {
    console.log("Could not reach Square:", String(err));
    return json({ error: "Checkout is having trouble right now. Please try again in a minute." }, 502);
  }
  if (!res.ok || !data.payment_link || !data.payment_link.url) {
    console.log("Square error", res.status, JSON.stringify(data.errors || data));
    return json({ error: "Checkout is having trouble right now. Please try again in a minute." }, 502);
  }
  return json({ url: data.payment_link.url, total: cart.grandTotal });
}

export function onRequest() {
  return json({ error: "Use POST." }, 405);
}
