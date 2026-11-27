// Renders the deal grid and wires up search, filters and sorting.
// All state also lives in the URL query string, so a filtered view can be
// linked to directly (?q=lego&category=Toys&store=Target&discount=50&sort=price).

import { CHECKED_LABEL, DEALS } from "./data.js";

const SIGNAL_LABEL = {
  "new-low": "New low",
  good: "Good price",
  routine: "Routine sale",
};

const DISCOUNT_BANDS = {
  all: () => true,
  "50": (pct) => pct >= 50,
  "30": (pct) => pct >= 30 && pct < 50,
  under30: (pct) => pct < 30,
};

function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.list) * 100);
}

function money(value) {
  return "$" + value.toFixed(2).replace(/\.00$/, "");
}

function readState() {
  const params = new URLSearchParams(window.location.search);
  return {
    q: (params.get("q") || "").trim(),
    category: params.get("category") || "All",
    store: params.get("store") || "All",
    discount: params.get("discount") || "all",
    sort: params.get("sort") || "discount",
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category !== "All") params.set("category", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.discount !== "all") params.set("discount", state.discount);
  if (state.sort !== "discount") params.set("sort", state.sort);
  const query = params.toString();
  history.replaceState(null, "", query ? "?" + query : window.location.pathname);
}

function fillOptions(select, values) {
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  }
}

function visibleDeals(state) {
  const needle = state.q.toLowerCase();
  const band = DISCOUNT_BANDS[state.discount] || DISCOUNT_BANDS.all;
  const rows = DEALS.filter((deal) => {
    if (needle && !deal.name.toLowerCase().includes(needle)) return false;
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    return band(discountPct(deal));
  });
  if (state.sort === "price") {
    rows.sort((a, b) => a.sale - b.sale || discountPct(b) - discountPct(a));
  } else if (state.sort === "checked") {
    rows.sort((a, b) => b.checked.localeCompare(a.checked) || discountPct(b) - discountPct(a));
  } else {
    rows.sort((a, b) => discountPct(b) - discountPct(a) || (b.list - b.sale) - (a.list - a.sale));
  }
  return rows;
}

function dealCard(deal) {
  const pct = discountPct(deal);
  const saved = deal.list - deal.sale;
  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML = "";
  const top = document.createElement("div");
  top.className = "card-top";
  const store = document.createElement("span");
  store.className = "store";
  store.textContent = deal.store;
  const category = document.createElement("span");
  category.className = "category";
  category.textContent = deal.category;
  top.append(store, category);
  const name = document.createElement("h2");
  name.textContent = deal.name;
  const prices = document.createElement("div");
  prices.className = "prices";
  const sale = document.createElement("span");
  sale.className = "sale";
  sale.textContent = money(deal.sale);
  const list = document.createElement("s");
  list.className = "list";
  list.textContent = money(deal.list);
  const badge = document.createElement("span");
  badge.className = "off";
  badge.textContent = "-" + pct + "%";
  prices.append(sale, list, badge);
  const savedLine = document.createElement("p");
  savedLine.className = "saved";
  savedLine.textContent = "You save " + money(saved) + " (" + pct + "% off)";
  const signal = document.createElement("p");
  signal.className = "signal signal-" + deal.signal;
  signal.textContent = "Is it really a deal? " + SIGNAL_LABEL[deal.signal] + " — " + deal.evidence;
  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = "Price checked " + deal.checked + " · Source: " + deal.source;
  const link = document.createElement("a");
  link.className = "buy";
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "View at " + deal.store + " ↗";
  card.append(top, name, prices, savedLine, signal, meta, link);
  return card;
}

function render() {
  const state = readState();
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  const rows = visibleDeals(state);
  grid.replaceChildren(...rows.map(dealCard));
  count.textContent =
    "Showing " + rows.length + " of " + DEALS.length + " deals" +
    (rows.length === 0 ? " — nothing matches. Clear the search or widen the filters." : "");
}

function init() {
  const state = readState();
  const search = document.getElementById("search");
  const category = document.getElementById("category");
  const store = document.getElementById("store");
  const discount = document.getElementById("discount");
  const sort = document.getElementById("sort");
  const reset = document.getElementById("reset");

  const categories = [...new Set(DEALS.map((deal) => deal.category))].sort();
  const stores = [...new Set(DEALS.map((deal) => deal.store))].sort();
  fillOptions(category, ["All", ...categories]);
  fillOptions(store, ["All", ...stores]);

  search.value = state.q;
  category.value = state.category;
  store.value = state.store;
  discount.value = state.discount;
  sort.value = state.sort;

  const onChange = () => {
    writeState({
      q: search.value.trim(),
      category: category.value,
      store: store.value,
      discount: discount.value,
      sort: sort.value,
    });
    render();
  };
  search.addEventListener("input", onChange);
  category.addEventListener("change", onChange);
  store.addEventListener("change", onChange);
  discount.addEventListener("change", onChange);
  sort.addEventListener("change", onChange);
  reset.addEventListener("click", () => {
    search.value = "";
    category.value = "All";
    store.value = "All";
    discount.value = "all";
    sort.value = "discount";
    onChange();
  });

  const stats = document.getElementById("stats");
  const biggest = Math.max(...DEALS.map(discountPct));
  const newLows = DEALS.filter((deal) => deal.signal === "new-low").length;
  stats.textContent =
    DEALS.length + " deals · " + stores.length + " stores · " +
    categories.length + " categories · biggest cut " + biggest + "% off · " +
    newLows + " new lows";

  render();
}

init();
