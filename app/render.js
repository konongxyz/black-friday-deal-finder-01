// DealHawk render: turns filtered deals into DOM. Keeps every card honest:
// sale price, usual price, computed discount, signal with its evidence,
// the source that showed the price, the check date, and the store link.
import { CHECKED_ON, DEALS } from "./deals.js";
import { discountPct, dollarsSaved, money, signalLabel } from "./filters.js";

const STORE_CLASS = {
  "Amazon": "st-amazon",
  "Best Buy": "st-bestbuy",
  "Walmart": "st-walmart",
  "Target": "st-target",
  "Costco": "st-costco",
  "Kohl's": "st-kohls",
  "Home Depot": "st-homedepot",
};

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

// One deal card. Prices and discount are rendered from the data, never typed.
export function dealCard(deal, cheapestByGroup) {
  const card = el("article", "card");
  const pct = discountPct(deal);
  const top = el("div", "card-top");
  top.append(el("span", "store " + (STORE_CLASS[deal.store] || ""), deal.store));
  top.append(el("span", "cat", deal.cat));
  card.append(top);
  card.append(el("h3", "name", deal.name));
  const prices = el("div", "prices");
  prices.append(el("span", "sale", money(deal.sale)));
  const was = el("span", "was", money(deal.was));
  prices.append(was);
  prices.append(el("span", "pct", "-" + pct + "%"));
  card.append(prices);
  card.append(el("p", "saved", "You save " + money(dollarsSaved(deal)) + " off the usual price"));
  const sig = el("p", "signal sig-" + deal.sig, signalLabel(deal.sig) + ": " + deal.ev);
  card.append(sig);
  if (cheapestByGroup && cheapestByGroup[deal.grp] === deal.id) {
    card.append(el("p", "best", "Best price across stores in this list"));
  }
  if (deal.code) {
    card.append(el("p", "code", "Code at checkout: " + deal.code));
  }
  const meta = el("p", "meta", "Checked " + CHECKED_ON + " · via " + deal.src);
  card.append(meta);
  const link = el("a", "deal-link", "View at " + deal.store + " ↗");
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  card.append(link);
  return card;
}

// The header statistics strip, computed from the full deal set.
export function renderStats(stats) {
  const host = document.getElementById("stats");
  host.replaceChildren();
  const items = [
    [String(stats.count), "real deals checked"],
    [String(stats.stores), "stores"],
    [String(stats.cats), "categories"],
    [stats.avgPct + "%", "average discount"],
    [stats.maxPct + "%", "deepest cut"],
    [money(stats.totalSaved), "total savings"],
  ];
  for (const [num, label] of items) {
    const box = el("div", "stat");
    box.append(el("strong", "", num));
    box.append(el("span", "", label));
    host.append(box);
  }
}

// "Same product, different stores" strip: cheapest store first.
export function renderCompare(groups) {
  const host = document.getElementById("compare");
  host.replaceChildren();
  if (!groups.length) return;
  host.append(el("h2", "", "Same product, different stores — cheapest first"));
  for (const g of groups) {
    const box = el("div", "compare-row");
    box.append(el("span", "compare-name", g[0].name));
    for (const d of g) {
      const chip = el("a", "compare-chip" + (d === g[0] ? " cheapest" : ""), d.store + " " + money(d.sale));
      chip.href = d.url;
      chip.target = "_blank";
      chip.rel = "noopener";
      box.append(chip);
    }
    host.append(box);
  }
}

// The deal grid plus the "Showing X of 48" line.
export function renderGrid(list, cheapestByGroup) {
  const grid = document.getElementById("grid");
  grid.replaceChildren();
  const count = document.getElementById("count");
  count.textContent = "Showing " + list.length + " of " + DEALS.length + " deals";
  if (!list.length) {
    grid.append(el("p", "empty", "No deals match those filters. Clear the search or lower the minimum discount."));
    return;
  }
  for (const d of list) grid.append(dealCard(d, cheapestByGroup));
}
