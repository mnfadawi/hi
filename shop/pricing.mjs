/* Works out a cart's lines, deal discounts and total.
   Used by the website cart AND by the secure checkout, so both always agree.
   All amounts are in cents. */
export function priceCart(catalog, items) {
  const byId = new Map(catalog.products.map((p) => [p.id, p]));
  const errors = [];
  const qtyById = new Map();

  for (const it of Array.isArray(items) ? items : []) {
    const p = byId.get(it && it.id);
    const q = Number(it && it.qty);
    if (!p) { errors.push("Unknown product: " + (it && it.id)); continue; }
    if (!Number.isInteger(q) || q < 1) { errors.push("Bad quantity for " + p.id); continue; }
    qtyById.set(p.id, Math.min((qtyById.get(p.id) || 0) + q, catalog.maxQtyPerItem));
  }

  const lines = [...qtyById].map(([id, qty]) => {
    const p = byId.get(id);
    return { id, name: p.name, size: p.size, group: p.group, qty, unit: p.price, amount: p.price * qty };
  });

  // Deals: within a group, every `deal.qty` units cost `deal.price`.
  // The most expensive units are bundled first, so the customer always gets the best price.
  const discounts = [];
  for (const deal of catalog.deals) {
    const groupLines = lines.filter((l) => l.group === deal.group);
    const units = [];
    groupLines.forEach((l) => { for (let i = 0; i < l.qty; i++) units.push(l.unit); });
    units.sort((a, b) => b - a);
    const bundles = Math.floor(units.length / deal.qty);
    let saved = 0;
    for (let b = 0; b < bundles; b++) {
      const normal = units.slice(b * deal.qty, (b + 1) * deal.qty).reduce((s, u) => s + u, 0);
      saved += Math.max(0, normal - deal.price);
    }
    if (saved > 0) discounts.push({ name: deal.name, group: deal.group, bundles, amount: saved, lineIds: groupLines.map((l) => l.id) });
  }

  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const discountTotal = discounts.reduce((s, d) => s + d.amount, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const shipping = shippingFor(catalog, count);
  return {
    lines, discounts, errors, count,
    subtotal, discountTotal, total: subtotal - discountTotal,
    shipping, grandTotal: subtotal - discountTotal + shipping
  };
}

export function shippingFor(catalog, count) {
  if (!count || !catalog.shipping) return 0;
  const tier = catalog.shipping.find((t) => t.upToItems === null || count <= t.upToItems);
  return tier ? tier.fee : 0;
}

export function money(cents) {
  return "$" + (cents / 100).toFixed(2).replace(/\.00$/, "");
}
