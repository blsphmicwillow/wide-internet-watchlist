const CODES = ["P01","P02","P03","P04","P05","P06","P07","P08","P09","P10","P11"];

const state = { items: [], feeds: [], filter: "ALL", loading: false };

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
      const weak = item.matchIn === "summary";
      for (const code of item.codes) {
        const chip = el("span", weak ? "code-chip weak" : "code-chip", code);
        const terms = item.matched && item.matched.length ? `matched: ${item.matched.join(", ")}` : "auto-tagged";
        chip.title = weak ? `${terms} (summary only, not the headline)` : terms;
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
  if (payload.snapshot) els.status.append(el("span", null, " / snapshot"));
  else if (payload.cached) els.status.append(el("span", null, " / cached"));

  els.stamp.textContent = `updated ${clock(payload.generatedAt)} UTC`;
}

async function fetchSignals() {
  try {
    const live = await fetch("/api/signals", { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!live.ok) throw new Error(`HTTP ${live.status}`);
    return await live.json();
  } catch (error) {
    const snapshot = await fetch("/data/signals.json", { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!snapshot.ok) throw error;
    const payload = await snapshot.json();
    return { ...payload, snapshot: true };
  }
}

async function load() {
  if (state.loading) return;
  state.loading = true;
  els.refresh.disabled = true;
  els.refresh.textContent = "Reloading";
  els.status.textContent = "Connecting to sources.";

  try {
    const payload = await fetchSignals();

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

function initTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  if (!tabs.length) return;

  const select = (tab) => {
    for (const other of tabs) {
      const on = other === tab;
      other.setAttribute("aria-selected", on ? "true" : "false");
      other.tabIndex = on ? 0 : -1;
      document.getElementById(other.getAttribute("aria-controls")).hidden = !on;
    }
    tab.focus();
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (event) => {
      const i = tabs.indexOf(tab);
      if (event.key === "ArrowRight") select(tabs[(i + 1) % tabs.length]);
      else if (event.key === "ArrowLeft") select(tabs[(i - 1 + tabs.length) % tabs.length]);
      else if (event.key === "Home") select(tabs[0]);
      else if (event.key === "End") select(tabs[tabs.length - 1]);
      else return;
      event.preventDefault();
    });
  });
}

function initMotion() {
  const targets = [...document.querySelectorAll("[data-reveal], [data-stagger]")];
  if (!targets.length) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    for (const target of targets) target.classList.add("in");
    return;
  }

  for (const target of targets) {
    if (!target.hasAttribute("data-stagger")) continue;
    [...target.children].forEach((child, index) => child.style.setProperty("--i", index));
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
  );

  for (const target of targets) observer.observe(target);
}

function initCounters() {
  const nodes = [...document.querySelectorAll("[data-count]")];
  if (!nodes.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const run = (node) => {
    const to = Number(node.dataset.count);
    if (!to) return;
    const started = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / 850);
      node.textContent = String(Math.round(to * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        run(entry.target);
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.5 },
  );

  for (const node of nodes) observer.observe(node);
}

initTabs();
initMotion();
initCounters();
els.refresh.addEventListener("click", load);
load();
