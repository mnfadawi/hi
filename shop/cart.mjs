/* =====================================================================
   SAHARA BITES — SHOPPING CART (runs in the customer's browser)
   Add to cart buttons, the cart count in the header, the cart page,
   and sending the order to the secure checkout.
   Prices and deals come from catalog.mjs; Square re-checks them at checkout.
   ===================================================================== */
import { CATALOG } from "./catalog.mjs";
import { priceCart, money } from "./pricing.mjs";
import { cleanCustomer } from "./customer.mjs";

const ROOT = new URL("../", import.meta.url);
const KEY = "sahara-bites-cart";
const SITE = window.SITE || {};
const PRETTY = /(^|\.)saharabites\.com$|\.workers\.dev$|\.pages\.dev$|\.github\.io$/.test(location.hostname);
const page = (p) => new URL(PRETTY ? p : p + "index.html", ROOT).href;
const byId = new Map(CATALOG.products.map((p) => [p.id, p]));

/* ---------- saving the cart on this device ---------- */
let memory = [];
let useMemory = false;
function load() {
  if (useMemory) return memory;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((i) => byId.has(i.id) && Number.isInteger(i.qty) && i.qty > 0) : [];
  } catch { useMemory = true; return memory; }
}
function save(items) {
  memory = items;
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { useMemory = true; /* storage blocked: keep the cart in memory */ }
  updateCount();
}
function setQty(id, qty) {
  const items = load().filter((i) => i.id !== id);
  if (qty > 0) items.push({ id, qty: Math.min(qty, CATALOG.maxQtyPerItem) });
  // keep the order items were first added
  const order = load().map((i) => i.id);
  items.sort((a, b) => (order.indexOf(a.id) + 1 || 1e9) - (order.indexOf(b.id) + 1 || 1e9));
  save(items);
}
function add(id, n = 1) {
  const cur = load().find((i) => i.id === id);
  setQty(id, (cur ? cur.qty : 0) + n);
}

/* ---------- customer details (required before checkout) ---------- */
const CKEY = "sahara-bites-customer";
function loadCustomer() { try { return JSON.parse(localStorage.getItem(CKEY) || "{}") || {}; } catch { return {}; } }
function saveCustomer(c) { try { localStorage.setItem(CKEY, JSON.stringify(c)); } catch { /* storage blocked */ } }
const esc = (v) => String(v || "").replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
function customerForm() {
  const c = loadCustomer();
  const f = (name, label, type, auto, extra = "") =>
    '<label class="cf-field"><span>' + label + ' <b aria-hidden="true">*</b></span><input name="' + name + '" type="' + type + '" autocomplete="' + auto + '" required value="' + esc(c[name]) + '"' + extra + "></label>";
  return '<fieldset class="cust-form" id="cust-form"><legend>Your details <small>(required)</small></legend>' +
    '<div class="cf-row">' + f("first", "First name", "text", "given-name") + f("last", "Last name", "text", "family-name") + "</div>" +
    f("phone", "Phone", "tel", "tel", ' inputmode="tel" placeholder="(310) 555-1234"') +
    f("email", "Email", "email", "email", ' placeholder="you@email.com"') +
    '<p class="cf-why">So we can reach you about your order. Square asks for your shipping address next.</p></fieldset>';
}
function readCustomer() {
  const form = document.getElementById("cust-form"); if (!form) return cleanCustomer({});
  const raw = {}; form.querySelectorAll("input").forEach((i) => { raw[i.name] = i.value; });
  saveCustomer(raw);
  const res = cleanCustomer(raw);
  const bad = { first: "first name", last: "last name", phone: "phone number (10 digits)", email: "email" };
  form.querySelectorAll("input").forEach((i) => i.classList.toggle("cf-bad", res.errors.includes(bad[i.name])));
  return res;
}

/* ---------- header count ---------- */
function updateCount() {
  const n = load().reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll(".cart-count").forEach((el) => { el.textContent = n; el.hidden = n === 0; });
  document.querySelectorAll(".cart-link").forEach((el) => el.setAttribute("aria-label", "Cart, " + n + (n === 1 ? " item" : " items")));
}

/* ---------- "Added" message ---------- */
let toastTimer;
function toast(text) {
  let t = document.getElementById("cart-toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "cart-toast";
    t.className = "toast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
  }
  t.innerHTML = '<span>' + text + '</span><a href="' + page("cart/") + '">View cart</a>';
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 4000);
}

/* ---------- Add to cart buttons:  <button data-add="biscoff-200"> ---------- */
document.querySelectorAll("[data-add]").forEach((btn) => {
  const p = byId.get(btn.getAttribute("data-add"));
  if (!p) { btn.disabled = true; btn.textContent = "Unavailable"; return; }
  btn.addEventListener("click", () => {
    add(p.id, 1);
    const label = btn.textContent;
    btn.textContent = "Added ✓";
    btn.classList.add("is-added");
    setTimeout(() => { btn.textContent = label; btn.classList.remove("is-added"); }, 1400);
    toast("Added: " + p.name.replace(" Dubai Chocolate", "") + ", " + p.size);
  });
});

/* ---------- Cart page ---------- */
const root = document.getElementById("cart-root");
function render() {
  if (!root) return;
  const cart = priceCart(CATALOG, load());
  if (!cart.lines.length) {
    root.innerHTML =
      '<div class="cart-empty"><p class="h-md">Your cart is empty.</p>' +
      '<p>Add something you love and it will show up here.</p>' +
      '<a class="btn btn-dark" href="' + page("dubai-chocolate/") + '">Shop Dubai chocolate</a></div>';
    return;
  }
  const rows = cart.lines.map((l) =>
    '<li class="cart-line" data-id="' + l.id + '">' +
      '<div class="cart-info"><strong>' + l.name + "</strong><span>" + l.size + " · " + money(l.unit) + " each</span></div>" +
      '<div class="stepper" role="group" aria-label="Quantity for ' + l.name + ", " + l.size + '">' +
        '<button type="button" data-step="-1" aria-label="One less">−</button>' +
        '<output aria-live="polite">' + l.qty + "</output>" +
        '<button type="button" data-step="1" aria-label="One more">+</button>' +
      "</div>" +
      '<span class="cart-amount price">' + money(l.amount) + "</span>" +
      '<button type="button" class="cart-remove" data-remove>Remove</button>' +
    "</li>").join("");
  const deals = cart.discounts.map((d) =>
    '<div class="sum-row sum-deal"><span>' + d.name + (d.bundles > 1 ? " ×" + d.bundles : "") + '</span><span class="price">−' + money(d.amount) + "</span></div>").join("");
  root.innerHTML =
    '<div class="cart-layout">' +
      '<ul class="cart-lines">' + rows + "</ul>" +
      '<aside class="cart-summary">' +
        "<h2>Order summary</h2>" +
        '<div class="sum-row"><span>Subtotal (' + cart.count + (cart.count === 1 ? " item" : " items") + ')</span><span class="price">' + money(cart.subtotal) + "</span></div>" +
        deals +
        '<div class="sum-row"><span>Shipping</span><span class="price">' + money(cart.shipping) + "</span></div>" +
        '<div class="sum-row sum-total"><span>Total</span><span class="price">' + money(cart.grandTotal) + "</span></div>" +
        (cart.discounts.length ? '<p class="sum-save">You save ' + money(cart.discountTotal) + " with deals.</p>" : '<p class="sum-hint">Tip: any 2 of the same size get the 2-for price.</p>') +
        customerForm() +
        '<button type="button" class="btn btn-dark btn-full" id="checkout-btn">Checkout securely</button>' +
        '<p class="sum-note">You\'ll pay on Square\'s secure checkout page: any card, Apple Pay, Google Pay or Cash App Pay. Square asks for your shipping address. We ship with the carrier we choose; shipping is based on how many items you order.</p>' +
        '<p class="sum-note"><strong>All sales are final.</strong> Our products are food and can\'t be returned. If something you paid for is sold out, we\'ll refund that item.</p>' +
        '<p class="sum-status" id="checkout-status" role="alert" hidden></p>' +
      "</aside>" +
    "</div>";
}
if (root) {
  render();
  root.addEventListener("click", (e) => {
    const line = e.target.closest(".cart-line");
    if (line && document.getElementById("cust-form")) { const raw = {}; document.querySelectorAll("#cust-form input").forEach((i) => { raw[i.name] = i.value; }); saveCustomer(raw); }
    if (line) {
      const id = line.getAttribute("data-id");
      const cur = load().find((i) => i.id === id);
      if (e.target.closest("[data-step]")) setQty(id, (cur ? cur.qty : 0) + Number(e.target.closest("[data-step]").getAttribute("data-step")));
      if (e.target.closest("[data-remove]")) setQty(id, 0);
      render();
      return;
    }
    if (e.target.closest("#checkout-btn")) checkout(e.target.closest("#checkout-btn"));
  });
}

/* ---------- Checkout: send ids + quantities, get Square's checkout page ---------- */
async function checkout(btn) {
  const status = document.getElementById("checkout-status");
  const show = (msg) => { status.textContent = msg; status.hidden = false; };
  if (!SITE.checkoutLive) {
    show("Online checkout is being connected to Square and will open soon. Questions? Text " + (SITE.phoneDisplay || "us") + ".");
    return;
  }
  const person = readCustomer();
  if (!person.ok) {
    show("Please fill in your " + person.errors.join(", ") + ".");
    const first = document.querySelector("#cust-form .cf-bad"); if (first) first.focus();
    return;
  }
  status.hidden = true;
  btn.disabled = true;
  const label = btn.textContent;
  btn.textContent = "Opening secure checkout…";
  try {
    const res = await fetch(new URL("api/checkout", ROOT), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: load(), customer: person.value })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.url) { location.href = data.url; return; }
    show(data.error || "Checkout is having trouble right now. Please try again in a minute.");
  } catch {
    show("We couldn't reach checkout. Check your internet connection and try again.");
  }
  btn.disabled = false;
  btn.textContent = label;
}

/* ---------- Thank-you page: the order is paid, so empty the cart ---------- */
if (document.getElementById("thank-you")) save([]);

updateCount();
window.addEventListener("storage", (e) => { if (e.key === KEY) { updateCount(); render(); } });
