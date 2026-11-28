const CODES = ["P01","P02","P03","P04","P05","P06","P07","P08","P09","P10","P11"];

const state = { items: [], feeds: [], filter: "ALL", loading: false };

const els = {
  filters: document.getElementById("filters"),
  body: document.getElementById("feedBody"),
  stamp: document.getElementById("stamp"),
  status: document.getElementById("feedStatus"),
  refresh: document.getElementById("refresh"),
  updated: document.getElementById("updated"),
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function clock(iso) {
  const d = new Date(iso);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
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
      chip.classList.add("quiet");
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
    const tr = el("tr", "filler");
    const td = el("td", null, state.loading ? "Retrieving public feeds." : "Nothing matches this filter.");
    td.colSpan = 5;
    tr.append(td);
    els.body.append(tr);
    return;
  }

  const frag = document.createDocumentFragment();
  rows.forEach((item, index) => {
    const tr = el("tr");

    tr.append(el("td", "n", String(index + 1).padStart(2, "0")));
    tr.append(el("td", "d", item.published ? item.published.slice(0, 10) : "undated"));

    const codeCell = el("td", "c");
    if (item.codes.length) {
      for (const code of item.codes) {
        const chip = el("span", "code-chip", code);
        chip.title = item.matched && item.matched.length
          ? `matched: ${item.matched.join(", ")}`
          : "auto-tagged";
        codeCell.append(chip);
      }
    } else {
      codeCell.append(el("span", "no-code", "none"));
    }
    tr.append(codeCell);

    const titleCell = el("td", "t");
    const link = el("a", null, item.title);
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer nofollow";
    titleCell.append(link);
    tr.append(titleCell);

    tr.append(el("td", "s", item.publisher));
    frag.append(tr);
  });
  els.body.append(frag);
}

function renderStatus(payload) {
  const ok = payload.feeds.filter((f) => f.ok).length;
  const total = payload.feeds.length;
  const failed = payload.feeds.filter((f) => !f.ok);

  els.status.replaceChildren(el("span", null, `${total} sources, ${ok} responding`));
  if (failed.length) {
    const warn = el("span", "warn", `, ${failed.map((f) => f.publisher).join(", ")} unavailable`);
    warn.title = failed.map((f) => `${f.publisher}: ${f.error}`).join("\n");
    els.status.append(warn);
  }
  if (payload.cached) els.status.append(el("span", null, " (cached)"));

  els.stamp.textContent = `updated ${clock(payload.generatedAt)} UTC`;
  if (els.updated) els.updated.textContent = `${clock(payload.generatedAt)} UTC`;
}

async function load() {
  if (state.loading) return;
  state.loading = true;
  els.refresh.disabled = true;
  els.refresh.textContent = "Reloading";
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
    renderStatus(payload);
  } catch (error) {
    els.body.replaceChildren();
    const tr = el("tr", "filler");
    const td = el("td", null, `Signals unavailable. ${String(error.message || error)}`);
    td.colSpan = 5;
    tr.append(td);
    els.body.append(tr);
    els.status.textContent = "Source retrieval failed.";
    els.stamp.textContent = "not updated";
  } finally {
    state.loading = false;
    els.refresh.disabled = false;
    els.refresh.textContent = "Reload";
  }
}

els.refresh.addEventListener("click", load);
load();
