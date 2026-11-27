// DealHawk filters: pure deal math, filtering, sorting and cross-store
// grouping. No DOM here, so every function is testable on its own.
import { DEALS } from "./deals.js";

// Discount percent of one deal, rounded to the nearest whole percent.
export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.was) * 100);
}

// Dollars saved on one deal.
export function dollarsSaved(deal) {
  return deal.was - deal.sale;
}

// The deal's signal as a short label for the card badge.
export function signalLabel(sig) {
  if (sig === "new-low") return "NEW LOW";
  if (sig === "strong") return "STRONG PRICE";
  return "ROUTINE SALE";
}

// Filter the deals by the active controls. `state` holds q, store, cat,
// minPct and sig; empty values mean "no filter on that axis".
export function filterDeals(state) {
  const q = (state.q || "").trim().toLowerCase();
  return DEALS.filter((d) => {
    if (state.store && d.store !== state.store) return false;
    if (state.cat && d.cat !== state.cat) return false;
    if (state.minPct && discountPct(d) < state.minPct) return false;
    if (state.sig && d.sig !== state.sig) return false;
    if (q) {
      const hay = (d.name + " " + d.store + " " + d.cat).toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  });
}

// Sort a filtered list. "discount" (default) is biggest percent off first;
// "savings" is most dollars saved first; the price sorts are by sale price.
export function sortDeals(list, sort) {
  const rows = list.slice();
  if (sort === "savings") return rows.sort((a, b) => dollarsSaved(b) - dollarsSaved(a));
  if (sort === "price-asc") return rows.sort((a, b) => a.sale - b.sale);
  if (sort === "price-desc") return rows.sort((a, b) => b.sale - a.sale);
  return rows.sort((a, b) => discountPct(b) - discountPct(a) || dollarsSaved(b) - dollarsSaved(a));
}

// Header statistics over the full deal set.
export function headerStats() {
  const totalSaved = DEALS.reduce((s, d) => s + dollarsSaved(d), 0);
  const avgPct = Math.round(DEALS.reduce((s, d) => s + discountPct(d), 0) / DEALS.length);
  const maxPct = Math.max(...DEALS.map(discountPct));
  const newLows = DEALS.filter((d) => d.sig === "new-low").length;
  const stores = new Set(DEALS.map((d) => d.store)).size;
  const cats = new Set(DEALS.map((d) => d.cat)).size;
  return { count: DEALS.length, stores, cats, totalSaved, avgPct, maxPct, newLows };
}

// Cross-store groups: the same product listed at more than one store,
// cheapest first, so shoppers can see the best price at a glance.
export function crossStoreGroups() {
  const byGroup = new Map();
  for (const d of DEALS) {
    if (!d.grp) continue;
    if (!byGroup.has(d.grp)) byGroup.set(d.grp, []);
    byGroup.get(d.grp).push(d);
  }
  return [...byGroup.values()]
    .filter((g) => g.length > 1)
    .map((g) => g.slice().sort((a, b) => a.sale - b.sale));
}

// Money as "$1,234.56".
export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
