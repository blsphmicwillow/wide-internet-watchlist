const CODES = ["P01","P02","P03","P04","P05","P06","P07","P08","P09","P10","P11"];

const state = {
  items: [],
  feeds: [],
  publishers: [],
  watcher: { threshold: 55, read: 0, cleared: 0, median: 0 },
  tier: "verified",
  filter: "ALL",
  query: "",
  sort: "score",
  loading: false,
};

const els = {
  filters: document.getElementById("filters"),
  body: document.getElementById("feedBody"),
  stamp: document.getElementById("stamp"),
  status: document.getElementById("feedStatus"),
  refresh: document.getElementById("refresh"),
  search: document.getElementById("search"),
  sort: document.getElementById("sort"),
  export: document.getElementById("export"),
  tierVerified: document.getElementById("tierVerified"),
  tierAll: document.getElementById("tierAll"),
  countVerified: document.getElementById("countVerified"),
  countAll: document.getElementById("countAll"),
  wThreshold: document.getElementById("wThreshold"),
  wRead: document.getElementById("wRead"),
  wCleared: document.getElementById("wCleared"),
  wMedian: document.getElementById("wMedian"),
  publisherRows: document.getElementById("publisherRows"),
  statRead: document.getElementById("statRead"),
  statVerified: document.getElementById("statVerified"),
  tableNote: document.querySelector(".table-note"),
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

function day(iso) {
  return iso ? iso.slice(0, 10) : "undated";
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

function visibleRows() {
  const query = state.query.trim().toLowerCase();
  let rows = state.items;

  if (state.tier === "verified") rows = rows.filter((item) => item.watcher.cleared);
  if (state.filter !== "ALL") rows = rows.filter((item) => item.codes.includes(state.filter));
  if (query) {
    rows = rows.filter((item) =>
      [item.title, item.publisher, item.codes.join(" "), (item.matched || []).join(" "), item.submitted ? "user submitted" : ""]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }

  const time = (item) => (item.published ? Date.parse(item.published) : 0);
  return [...rows].sort((a, b) =>
    state.sort === "new" ? time(b) - time(a) : b.watcher.score - a.watcher.score,
  );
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
}

function codeCell(item) {
  const cell = el("td", "c");
  if (!item.codes.length) {
    cell.append(el("span", "no-code", "none"));
    return cell;
  }
  const weak = item.matchIn === "summary";
  for (const code of item.codes) {
    const chip = el("span", weak ? "code-chip weak" : "code-chip", code);
    const terms = item.matched && item.matched.length ? `matched: ${item.matched.join(", ")}` : "auto-tagged";
    chip.title = weak ? `${terms} (found in the publisher's summary)` : terms;
    cell.append(chip);
  }
  return cell;
}

function emptyRow(message) {
  const tr = el("tr", "filler");
  const td = el("td", null, message);
  td.colSpan = 7;
  tr.append(td);
  return tr;
}

function renderRows() {
  const rows = visibleRows();
  els.body.replaceChildren();

  if (!rows.length) {
    if (state.tier === "verified" && !state.query && state.filter === "ALL") {
      els.body.append(emptyRow(`Nothing has cleared ${state.watcher.threshold} in this batch. Switch to All to read the pool.`));
    } else {
      els.body.append(emptyRow("Nothing matches this filter."));
    }
    return;
  }

  const frag = document.createDocumentFragment();

  rows.forEach((item, index) => {
    const tr = el("tr", item.watcher.cleared ? "cleared row-in" : "row-in");
    tr.dataset.url = item.url;
    tr.style.animationDelay = `${Math.min(index, 14) * 14}ms`;
    tr.append(el("td", "n", String(index + 1).padStart(2, "0")));
    tr.append(el("td", "d", day(item.published)));

    const score = el("td", "sc");
    const inner = el("div", "sc-inner");
    inner.append(el("span", "score-n", String(item.watcher.score)));
    const bar = el("span", "score-bar");
    const fill = el("i");
    bar.append(fill);
    inner.append(bar);
    score.append(inner);
    tr.append(score);

    tr.append(codeCell(item));

    const titleCell = el("td", "t");
    if (item.submitted) titleCell.append(el("span", "sub-chip", "User Submitted"), document.createTextNode(" "));
    const link = el("a", null, item.title);
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer nofollow";
    titleCell.append(link);
    tr.append(titleCell);

    tr.append(el("td", "s", item.publisher));

    const actions = el("td", "a");
    const why = el("button", "act", "why");
    why.type = "button";
    why.dataset.why = "1";
    const cite = el("button", "act", "cite");
    cite.type = "button";
    cite.dataset.cite = "1";
    actions.append(why, cite);
    tr.append(actions);

    frag.append(tr);
  });

  els.body.append(frag);

  requestAnimationFrame(() => {
    const bars = els.body.querySelectorAll(".score-bar i");
    bars.forEach((bar, index) => {
      bar.style.width = `${rows[index].watcher.score}%`;
    });
  });
}

function citation(item) {
  const codes = item.codes.length ? ` [${item.codes.join(" ")}]` : "";
  return `"${item.title}", ${item.publisher}, ${day(item.published)}. ${item.url}${codes} Watcher ${item.watcher.score}/100.`;
}

function detailRow(item) {
  const tr = el("tr", "why-row");
  const td = el("td");
  td.colSpan = 7;

  const box = el("div", "why");
  box.append(el("p", "why-head", `The Watcher scored this ${item.watcher.score} of 100.`));

  if (item.watcher.reasons.length) {
    const list = el("ul");
    for (const reason of item.watcher.reasons) {
      const li = el("li");
      li.append(el("span", null, reason.label));
      const value = el("b", reason.delta < 0 ? "neg" : null, `${reason.delta > 0 ? "+" : ""}${reason.delta}`);
      li.append(value);
      list.append(li);
    }
    box.append(list);
  } else {
    box.append(el("p", "why-note", "No signal fired."));
  }

  const note = item.watcher.cleared
    ? "Above the threshold, with a document or independent corroboration. The number reads the reporting, so check the source before relying on it."
    : item.watcher.score >= state.watcher.threshold
      ? `The score clears ${state.watcher.threshold}, but no document or corroboration was found, so it stays in the pool.`
      : "Below the threshold. It stays in the open pool.";
  const prefix = item.watcher.limited
    ? "Submitted site. The score stays below the threshold until another publisher carries the same story. "
    : "";
  box.append(el("p", "why-note", prefix + note));

  td.append(box);
  tr.append(td);
  return tr;
}

function showCitation(tr, text) {
  const next = tr.nextElementSibling;
  if (next && next.classList.contains("cite-row")) {
    next.remove();
    return;
  }
  const row = el("tr", "cite-row");
  const cell = el("td");
  cell.colSpan = 7;
  const box = el("div", "why");
  box.append(el("p", "why-head", "Copy this by hand. The browser refused clipboard access."));
  const line = el("p", "cite-text", text);
  box.append(line);
  cell.append(box);
  row.append(cell);
  tr.after(row);
  const range = document.createRange();
  range.selectNodeContents(line);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}

async function copyCitation(item, button) {
  const text = citation(item);
  let copied = false;

  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    area.remove();
  }

  button.textContent = copied ? "copied" : "select";
  if (!copied) showCitation(button.closest("tr"), text);

  setTimeout(() => {
    button.textContent = "cite";
  }, 1600);
}

function handleTableClick(event) {
  const button = event.target.closest("button.act");
  if (!button) return;
  const tr = button.closest("tr");
  const item = state.items.find((candidate) => candidate.url === tr.dataset.url);
  if (!item) return;

  if (button.dataset.cite) {
    copyCitation(item, button);
    return;
  }

  const next = tr.nextElementSibling;
  if (next && next.classList.contains("why-row")) {
    next.remove();
    button.classList.remove("on");
    return;
  }
  button.classList.add("on");
  tr.after(detailRow(item));
}

function csvCell(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function exportCsv() {
  const rows = visibleRows();
  if (!rows.length) return;
  const header = ["date", "score", "codes", "publisher", "title", "url"];
  const body = rows.map((item) =>
    [day(item.published), item.watcher.score, item.codes.join(" "), item.publisher, item.title, item.url]
      .map(csvCell)
      .join(","),
  );
  const blob = new Blob([[header.join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `watchlist-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
  els.export.textContent = `CSV ${rows.length}`;
  setTimeout(() => {
    els.export.textContent = "Export CSV";
  }, 1600);
}

function renderStatus(payload) {
  const ok = payload.feeds.filter((feed) => feed.ok).length;
  const total = payload.feeds.length;
  const failed = payload.feeds.filter((feed) => !feed.ok);

  els.status.replaceChildren(el("span", null, `${total} sources, ${ok} responding`));
  if (failed.length) {
    const warn = el("span", "warn", `, ${failed.map((feed) => feed.publisher).join(", ")} unavailable`);
    warn.title = failed.map((feed) => `${feed.publisher}: ${feed.error}`).join("\n");
    els.status.append(warn);
  }
  if (payload.snapshot) els.status.append(el("span", null, " / snapshot"));
  else if (payload.cached) els.status.append(el("span", null, " / cached"));

  els.stamp.textContent = `updated ${clock(payload.generatedAt)} UTC`;
}

function animateNumber(node, to) {
  if (node.dataset.count === String(to)) return;
  node.dataset.count = String(to);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || to === 0) {
    node.textContent = String(to);
    return;
  }
  const started = performance.now();
  const from = Number(node.textContent) || 0;
  const tick = (now) => {
    const progress = Math.min(1, (now - started) / 700);
    const eased = 1 - Math.pow(1 - progress, 3);
    node.textContent = String(Math.round(from + (to - from) * eased));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function renderWatcher() {
  const watcher = state.watcher;
  els.wThreshold.textContent = String(watcher.threshold);
  els.wRead.textContent = String(watcher.read);
  els.wCleared.textContent = String(watcher.cleared);
  els.wMedian.textContent = String(watcher.median);
  els.countVerified.textContent = String(watcher.cleared);
  els.countAll.textContent = String(state.items.length);
  animateNumber(els.statRead, watcher.read);
  animateNumber(els.statVerified, watcher.cleared);
  els.tableNote.textContent = `Scores come from The Watcher, which reads headlines and publisher summaries. At ${watcher.threshold} the item moves to the verified base. The number reads the reporting, so check the source before relying on it.`;
}

function renderPublishers() {
  if (!els.publisherRows) return;
  const rows = state.publishers;
  els.publisherRows.replaceChildren();
  if (!rows.length) {
    const tr = el("tr");
    const td = el("td", null, "No source data yet.");
    td.colSpan = 4;
    tr.append(td);
    els.publisherRows.append(tr);
    return;
  }
  for (const publisher of rows) {
    const tr = el("tr");
    tr.append(el("td", null, publisher.publisher));
    tr.append(el("td", "k", publisher.kind));
    tr.append(el("td", publisher.items ? "n" : "n zero", String(publisher.items)));
    tr.append(el("td", publisher.cleared ? "n" : "n zero", String(publisher.cleared)));
    els.publisherRows.append(tr);
  }
}

function setTier(tier) {
  state.tier = tier;
  for (const button of [els.tierVerified, els.tierAll]) {
    const on = button.dataset.tier === tier;
    button.classList.toggle("active", on);
    button.setAttribute("aria-pressed", on ? "true" : "false");
  }
  renderRows();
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

    state.items = (payload.items || []).map((item) => ({
      ...item,
      watcher: item.watcher || { score: 0, reasons: [], cleared: false },
    }));
    state.feeds = payload.feeds || [];
    state.publishers = payload.publishers || [];
    state.watcher = payload.watcher || {
      threshold: 55,
      read: state.items.length,
      cleared: state.items.filter((item) => item.watcher.cleared).length,
      median: 0,
    };
    state.filter = "ALL";
    state.query = "";
    els.search.value = "";
    if (state.watcher.cleared === 0) state.tier = "all";

    for (const button of [els.tierVerified, els.tierAll]) {
      const on = button.dataset.tier === state.tier;
      button.classList.toggle("active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    }

    renderFilters();
    renderWatcher();
    renderPublishers();
    renderRows();
    renderStatus(payload);
  } catch (error) {
    els.body.replaceChildren();
    els.body.append(emptyRow(`Signals unavailable. ${String(error.message || error)}`));
    els.status.textContent = "Source retrieval failed.";
    els.stamp.textContent = "not updated";
  } finally {
    state.loading = false;
    els.refresh.disabled = false;
    els.refresh.textContent = "Reload";
  }
}

function initTabs() {
  for (const list of document.querySelectorAll(".tablist")) {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    if (!tabs.length) continue;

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
}

function initTools() {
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

  els.tierVerified.addEventListener("click", () => setTier("verified"));
  els.tierAll.addEventListener("click", () => setTier("all"));
  els.body.addEventListener("click", handleTableClick);
  els.export.addEventListener("click", exportCsv);

  els.search.addEventListener("input", () => {
    state.query = els.search.value;
    renderRows();
  });

  els.sort.addEventListener("change", () => {
    state.sort = els.sort.value;
    renderRows();
  });

  document.addEventListener("keydown", (event) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName);
    if (event.key === "/" && !typing) {
      event.preventDefault();
      els.search.focus();
    } else if (event.key === "Escape" && event.target === els.search) {
      els.search.value = "";
      state.query = "";
      renderRows();
      els.search.blur();
    }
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

function initManifesto() {
  const dialog = document.getElementById("manifestoDialog");
  if (!dialog) return;

  for (const trigger of document.querySelectorAll("[data-manifesto]")) {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      dialog.showModal();
    });
  }

  const close = document.getElementById("manifestoClose");
  if (close) close.addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function initForm() {
  const form = document.getElementById("submitForm");
  if (!form) return;

  const status = document.getElementById("submitStatus");
  const button = form.querySelector('button[type="submit"]');
  const url = document.getElementById("submitUrl");
  const details = document.getElementById("submitDetails");
  const trap = document.getElementById("submitWebsite");

  const say = (message, kind) => {
    status.textContent = message;
    status.className = kind ? `form-status ${kind}` : "form-status";
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const data = {
      url: url.value.trim(),
      details: details.value.trim(),
      website: trap.value,
    };

    if (!/^https?:\/\/[^\s/]+\.[^\s]+/i.test(data.url)) {
      say("Enter a full address starting with http:// or https://.", "error");
      url.focus();
      return;
    }
    if (data.details.length < 10) {
      say("Add a sentence about what should be reviewed.", "error");
      details.focus();
      return;
    }

    button.disabled = true;
    say("Sending.", "");

    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || `HTTP ${response.status}`);
      form.reset();
      const score = typeof result.score === "number" ? result.score : null;
      say(
        score === null
          ? "Received. It joins the list at the next refresh."
          : `Received. The Watcher read it at ${score} of 100; it joins the list at the next refresh.`,
        "ok",
      );
    } catch (error) {
      say(`Not sent. ${String(error.message || error)}`, "error");
    } finally {
      button.disabled = false;
    }
  });
}

initTabs();
initTools();
initForm();
initManifesto();
initMotion();
els.refresh.addEventListener("click", load);
load();
