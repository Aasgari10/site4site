// English samples price in US dollars: their shop's amounts, written in the shop currency like the RTL ones, are
// converted at one rate and rounded to whole dollars.
import type { ResumeData } from "@rb/schema";

const RATE = 50_000; // the shop currency per dollar, for sample prices only
const MONEY = new Set(["price", "salePrice", "shippingFee", "freeShippingFrom", "maxDiscount", "minTotal", "amount"]);
const usd = (n: number) => (n > 0 ? Math.max(1, Math.round(n / RATE)) : n);

function walk(v: unknown, key = ""): unknown {
  if (Array.isArray(v)) return key === "amounts" ? v.map((n) => (typeof n === "number" ? usd(n) : n)) : v.map((x) => walk(x));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === "number" && MONEY.has(k) ? usd(x) : walk(x, k)]));
  return v;
}

/** The sample with every shop amount in dollars. */
export function toDollars(data: ResumeData): ResumeData {
  return data.site?.shop ? { ...data, site: { ...data.site, shop: walk(data.site.shop) as typeof data.site.shop } } : data;
}
