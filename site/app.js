const CODES = ["P01","P02","P03","P04","P05","P06","P07","P08","P09","P10","P11"];

const state = {
  items: [],
  feeds: [],
  filter: "ALL",
  loading: false,
};

const els = {
  filters: document.getElementById("filters"),
  body: document.getElementById("feedBody"),
  stamp: document.getElementById("stamp"),
  status: document.getElementById("feedStatus"),
  refresh: document.getElementById("refresh"),
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function counts() {
  const map = new Map(CODES.map((code) => [code, 0]));
  for (const item of state.items) {
    for (const code of item.codes) {
      if (map.has(code)) map.set(code, map.get(code) + 1);
    }
  }
  return map;
}

function renderFilters() {
  const tally = counts();
  els.filters.replaceChildren();

  const all = el("button", "chip active", `All ${state.items.length}`);
  all.type = "button";
  all.dataset.code = "ALL";
  all.setAttribute("aria-pressed", "true");
  els.filters.append(all);

  for (const code of CODES) {
    const n = tally.get(code) || 0;
    const chip = el("button", "chip", `${code} ${n}`);
    chip.type = "button";
    chip.dataset.code = code;
    chip.setAttribute("aria-pressed", "false");
    if (n === 0) {
      chip.classList.add("empty");
      chip.disabled = true;
    }
    els.filters.append(chip);
  }

  els.filters.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-code]");
    if (!button || button.disabled) return;
    state.filter = button.dataset.code;
    for (const chip of els.filters.querySelectorAll("button")) {
      const on = chip.dataset.code === state.filter;
      chip.classList.toggle("active", on);
      chip.setAttribute("aria-pressed", on ? "true" : "false");
    }
    renderRows();
  });
}

function renderRows() {
  const rows = state.items.filter(
    (item) => state.filter === "ALL" || item.codes.includes(state.filter),
  );

  els.body.replaceChildren();

  if (!rows.length) {
    const tr = el("tr", "empty-row");
    const td = el("td", null, state.loading ? "Retrieving public feeds." : "No items match this filter.");
    td.colSpan = 5;
    tr.append(td);
    els.body.append(tr);
    return;
  }

  const frag = document.createDocumentFragment();
  for (const item of rows) {
    const tr = el("tr");

    const date = el("td", "col-date", item.published ? item.published.slice(0, 10) : "undated");
    date.title = item.published || "no date in feed";

    const codeCell = el("td", "col-code");
    if (item.codes.length) {
      for (const code of item.codes) {
        const chip = el("span", "tag code", code);
        chip.title = item.matched && item.matched.length
          ? `Auto-tagged on: ${item.matched.join(", ")}`
          : "auto-tagged";
        codeCell.append(chip);
      }
    } else {
      codeCell.append(el("span", "tag plain", "NO CODE"));
    }

    const titleCell = el("td", "col-title");
    const link = el("a", null, item.title);
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer nofollow";
    titleCell.append(link);

    const source = el("td", "col-source", item.publisher);
    const statusCell = el("td", "col-state");
    statusCell.append(el("span", "state", "unreviewed"));

    tr.append(date, codeCell, titleCell, source, statusCell);
    frag.append(tr);
  }
  els.body.append(frag);
}

function renderFeedStatus(payload) {
  const ok = payload.feeds.filter((f) => f.ok).length;
  const total = payload.feeds.length;
  const failed = payload.feeds.filter((f) => !f.ok);

  els.status.replaceChildren();
  els.status.append(
    el("span", "live-dot"),
    el("span", null, `${total} sources, ${ok} responding`),
  );
  if (failed.length) {
    const detail = el(
      "span",
      "status-warn",
      ` | unavailable: ${failed.map((f) => f.publisher).join(", ")}`,
    );
    detail.title = failed.map((f) => `${f.publisher}: ${f.error}`).join("\n");
    els.status.append(detail);
  }

  const when = new Date(payload.generatedAt);
  const hh = String(when.getUTCHours()).padStart(2, "0");
  const mm = String(when.getUTCMinutes()).padStart(2, "0");
  els.stamp.textContent = `updated ${hh}:${mm} UTC${payload.cached ? " (cached)" : ""}`;
}

async function load() {
  if (state.loading) return;
  state.loading = true;
  els.refresh.disabled = true;
  els.refresh.textContent = "Refreshing";
  els.status.textContent = "Connecting to sources.";

  try {
    const response = await fetch("/api/signals", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();

    state.items = payload.items || [];
    state.feeds = payload.feeds || [];
    state.filter = "ALL";

    renderFilters();
    renderRows();
    renderFeedStatus(payload);
  } catch (error) {
    els.body.replaceChildren();
    const tr = el("tr", "empty-row");
    const td = el("td", null, `Signals unavailable. ${String(error.message || error)}`);
    td.colSpan = 5;
    tr.append(td);
    els.body.append(tr);
    els.status.textContent = "Source retrieval failed.";
    els.stamp.textContent = "not updated";
  } finally {
    state.loading = false;
    els.refresh.disabled = false;
    els.refresh.textContent = "Refresh";
  }
}

els.refresh.addEventListener("click", load);
load();
