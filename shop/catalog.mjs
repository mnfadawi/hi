/* =====================================================================
   SAHARA BITES — PRODUCTS, PRICES AND DEALS
   This is the ONE list of everything for sale. The website's cart and the
   secure checkout both read it, so prices always match.
   Prices are in CENTS: 500 = $5.00, 1200 = $12.00.

   To add a product: copy a line in "products" and give it a new id.
   "group" ties products together for deals (e.g. all 200g bars).
   ===================================================================== */
export const CATALOG = {
  currency: "USD",

  products: [
    // ---- Dubai chocolate ----
    { id: "pistachio-55",  collection: "dubai-chocolate", name: "Pistachio Dubai Chocolate",       size: "Small 55g",         group: "dc-55g",  price: 500 },
    { id: "pistachio-100", collection: "dubai-chocolate", name: "Pistachio Dubai Chocolate",       size: "Medium 100g",       group: "dc-100g", price: 800 },
    { id: "pistachio-120", collection: "dubai-chocolate", name: "Pistachio Dubai Chocolate",       size: "Medium-Large 120g", group: "dc-120g", price: 1000 },
    { id: "pistachio-200", collection: "dubai-chocolate", name: "Pistachio Dubai Chocolate",       size: "Large 200g",        group: "dc-200g", price: 1200 },
    { id: "biscoff-200",   collection: "dubai-chocolate", name: "Biscoff / Lotus Dubai Chocolate", size: "Large 200g",        group: "dc-200g", price: 1200 },
    { id: "dark-200",      collection: "dubai-chocolate", name: "Dark Dubai Chocolate",            size: "Large 180g",        group: "dc-200g", price: 1200 },
    { id: "mango-200",     collection: "dubai-chocolate", name: "Mango Dubai Chocolate",           size: "Large 200g",        group: "dc-200g", price: 1200 }
  ],

  /* Deals: every "qty" items from the same group cost "price" together.
     Applied automatically in the cart and at checkout. */
  deals: [
    { group: "dc-55g",  qty: 2, price: 900,  name: "2 for $9 deal (55g)" },
    { group: "dc-100g", qty: 2, price: 1500, name: "2 for $15 deal (100g)" },
    { group: "dc-120g", qty: 2, price: 1800, name: "2 for $18 deal (120g)" },
    { group: "dc-200g", qty: 2, price: 2000, name: "2 for $20 deal (large bars, mix flavors)" }
  ],

  /* Shipping: based on how many items are in the order (in cents).
     Change these numbers anytime; the cart and checkout update together. */
  shipping: [
    { upToItems: 3,    fee: 600 },    // 1–3 items: $6
    { upToItems: null, fee: 1000 }    // 4 or more: $10
  ],

  maxQtyPerItem: 50
};
