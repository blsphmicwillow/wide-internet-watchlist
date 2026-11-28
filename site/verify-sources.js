import { readFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FEEDS } from "./lib/signals.js";

// Checks that every feed responds, that a sample of published items resolves,
// and that the citations in the first dossier still open. Writes a report to
// site/data/sources.json for the record.

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const UA = "WIW-Verify/0.1 (wide internet watchlist)";

async function get(url, timeout = 14000) {
  const started = Date.now();
  const response = await fetch(url, {
    redirect: "follow",
    headers: { "User-Agent": UA, Accept: "*/*" },
    signal: AbortSignal.timeout(timeout),
  });
  if (response.body) await response.body.cancel().catch(() => {});
  return { status: response.status, ms: Date.now() - started, finalUrl: response.url };
}

async function pool(items, limit, worker) {
  const results = [];
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await worker(items[index]);
    }
  });
  await Promise.all(runners);
  return results;
}

function newestDate(xml) {
  const matches = [...xml.matchAll(/<(pubDate|published|updated)[^>]*>([\s\S]*?)<\/\1>/gi)];
  const dates = matches
    .map((m) => Date.parse(m[2].replace(/<!\[CDATA\[|\]\]>/g, "").trim()))
    .filter((n) => !Number.isNaN(n));
  return dates.length ? new Date(Math.max(...dates)).toISOString() : null;
}

function itemLinks(xml, limit) {
  const links = [...xml.matchAll(/<link>\s*(https?:\/\/[^<\s]+)\s*<\/link>/gi)].map((m) => m[1]);
  const hrefs = [...xml.matchAll(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/gi)].map((m) => m[1]);
  return [...new Set([...links, ...hrefs])].slice(0, limit);
}

const feedResults = await pool(FEEDS, 4, async (feed) => {
  try {
    const started = Date.now();
    const response = await fetch(feed.url, {
      headers: { "User-Agent": UA },
      signal: AbortSignal.timeout(14000),
    });
    const xml = await response.text();
    const count = (xml.match(/<(item|entry)\b/gi) || []).length;
    const links = itemLinks(xml, 3);
    const samples = await pool(links, 2, async (url) => {
      try {
        const r = await get(url);
        return { url, status: r.status };
      } catch (error) {
        return { url, status: 0, error: String(error.message || error) };
      }
    });
    return {
      publisher: feed.publisher,
      url: feed.url,
      ok: response.ok && count > 0,
      status: response.status,
      items: count,
      newest: newestDate(xml),
      ms: Date.now() - started,
      sampled: samples,
    };
  } catch (error) {
    return { publisher: feed.publisher, url: feed.url, ok: false, error: String(error.message || error), sampled: [] };
  }
});

let dossier = [];
try {
  const text = await readFile(join(root, "docs", "03-case-dossier-wiw-2026-0001.md"), "utf8");
  const urls = [...new Set([...text.matchAll(/^URL: (\S+)$/gm)].map((m) => m[1]))];
  dossier = await pool(urls, 3, async (url) => {
    try {
      const r = await get(url);
      const blocked = r.status === 401 || r.status === 403;
      return { url, status: r.status, ok: r.status < 400, blocked };
    } catch (error) {
      return { url, status: 0, ok: false, error: String(error.message || error) };
    }
  });
} catch (error) {
  console.error(`Dossier check skipped: ${String(error.message || error)}`);
}

const feedsOk = feedResults.filter((f) => f.ok).length;
const links = feedResults.flatMap((f) => f.sampled || []);
const linksOk = links.filter((l) => l.status > 0 && l.status < 400).length;
const citesOk = dossier.filter((d) => d.ok).length;
const citesBlocked = dossier.filter((d) => d.blocked).length;

console.log("Feeds");
for (const feed of feedResults) {
  const state = feed.ok ? "ok " : "FAIL";
  const newest = feed.newest ? feed.newest.slice(0, 10) : "no date";
  console.log(`  ${state} ${String(feed.items || 0).padStart(3)} items  newest ${newest}  ${feed.publisher}${feed.error ? ` (${feed.error})` : ""}`);
}
console.log(`  ${feedsOk}/${feedResults.length} feeds responsive`);

console.log("Sampled items");
for (const link of links) {
  console.log(`  ${String(link.status).padStart(3)} ${link.url.slice(0, 96)}`);
}
console.log(`  ${linksOk}/${links.length} sampled links resolve`);

if (dossier.length) {
  console.log("Dossier citations");
  for (const cite of dossier) {
    const flag = cite.ok ? "ok" : cite.blocked ? "blocked" : "dead";
    console.log(`  ${String(cite.status).padStart(3)} ${flag.padEnd(8)} ${cite.url.slice(0, 90)}`);
  }
  const blocked = dossier.filter((c) => c.blocked).length;
  console.log(`  ${citesOk}/${dossier.length} citations resolve, ${blocked} blocked to automated requests`);
}

await mkdir(join(here, "data"), { recursive: true });
await Bun.write(
  join(here, "data", "sources.json"),
  `${JSON.stringify(
    {
      checkedAt: new Date().toISOString(),
      feeds: feedResults,
      citations: dossier,
      summary: {
        feedsOk,
        feeds: feedResults.length,
        linksOk,
        links: links.length,
        citesOk,
        citesBlocked,
        citations: dossier.length,
      },
    },
    null,
    2,
  )}\n`,
);

const citationsAccountedFor = dossier.every((cite) => cite.ok || cite.blocked);
process.exit(feedsOk === feedResults.length && citationsAccountedFor ? 0 : 1);
