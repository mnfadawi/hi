/* Checks the customer's contact details. Used by the website, the links page
   AND the secure checkout, so these fields are required everywhere. */
export function cleanCustomer(c) {
  const s = (v, max = 80) => String((c && c[v]) || "").replace(/\s+/g, " ").trim().slice(0, max);
  const value = { first: s("first", 40), last: s("last", 40), email: s("email", 100).toLowerCase(), phone: s("phone", 30) };
  const digits = value.phone.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  const errors = [];
  if (!value.first) errors.push("first name");
  if (!value.last) errors.push("last name");
  if (digits.length !== 10) errors.push("phone number (10 digits)");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.email)) errors.push("email");
  value.phoneE164 = digits.length === 10 ? "+1" + digits : "";
  value.phone = digits.length === 10 ? "(" + digits.slice(0, 3) + ") " + digits.slice(3, 6) + "-" + digits.slice(6) : value.phone;
  return { ok: !errors.length, errors, value };
}
