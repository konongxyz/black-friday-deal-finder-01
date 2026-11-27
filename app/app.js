// DealHawk app: wires the controls to the filters and renders the page.
// State lives in the URL query (?q= &store= &cat= &min= &sort= &sig=), so a
// filtered view is a link anyone can open, and screenshots can show a
// filter actually working.
import { CATEGORIES, CHECKED_ON_WIB, DEALS, STORES } from "./deals.js";
import { crossStoreGroups, filterDeals, headerStats, sortDeals } from "./filters.js";
import { renderCompare, renderGrid, renderStats } from "./render.js";

const params = new URLSearchParams(location.search);

function readState() {
  return {
    q: params.get("q") || "",
    store: params.get("store") || "",
    cat: params.get("cat") || "",
    minPct: Number(params.get("min") || 0),
    sort: params.get("sort") || "discount",
    sig: params.get("sig") || "",
  };
}

function writeState(state) {
  const next = new URLSearchParams();
  if (state.q) next.set("q", state.q);
  if (state.store) next.set("store", state.store);
  if (state.cat) next.set("cat", state.cat);
  if (state.minPct) next.set("min", String(state.minPct));
  if (state.sort && state.sort !== "discount") next.set("sort", state.sort);
  if (state.sig) next.set("sig", state.sig);
  const qs = next.toString();
  history.replaceState(null, "", qs ? "?" + qs : location.pathname);
}

function cheapestByGroup() {
  const map = {};
  for (const g of crossStoreGroups()) map[g[0].grp] = g[0].id;
  return map;
}

function apply() {
  const state = readState();
  const list = sortDeals(filterDeals(state), state.sort);
  renderGrid(list, cheapestByGroup());
}

function chipRow(hostId, pairs, current, onPick, allLabel) {
  const host = document.getElementById(hostId);
  host.replaceChildren();
  const mk = (label, value) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (current === value ? " on" : "");
    b.textContent = label;
    b.addEventListener("click", () => onPick(value));
    host.append(b);
  };
  mk(allLabel, "");
  for (const [value, label] of pairs) mk(label, value);
}

function buildChips() {
  const state = readState();
  const sync = (patch) => {
    const next = { ...readState(), ...patch };
    writeState(next);
    buildChips();
    apply();
  };
  chipRow("store-chips", STORES.map((s) => [s, s]), state.store, (v) => sync({ store: v }), "All stores");
  chipRow("cat-chips", CATEGORIES.map((c) => [c, c]), state.cat, (v) => sync({ cat: v }), "All categories");
  chipRow("sig-chips", [["new-low", "New low"], ["strong", "Strong price"], ["routine", "Routine sale"]], state.sig, (v) => sync({ sig: v }), "Any signal");
}

function buildControls() {
  const state = readState();
  const search = document.getElementById("q");
  search.value = state.q;
  search.addEventListener("input", () => {
    writeState({ ...readState(), q: search.value });
    apply();
  });
  const min = document.getElementById("min");
  min.value = String(state.minPct || 0);
  min.addEventListener("change", () => {
    writeState({ ...readState(), minPct: Number(min.value) });
    apply();
  });
  const sort = document.getElementById("sort");
  sort.value = state.sort;
  sort.addEventListener("change", () => {
    writeState({ ...readState(), sort: sort.value });
    apply();
  });
  buildChips();
}

document.getElementById("checked-line").textContent =
  "Prices checked " + CHECKED_ON_WIB + " from the deals sources named on each card. Prices can change; the store listing is final.";
renderStats(headerStats());
renderCompare(crossStoreGroups());
buildControls();
apply();
