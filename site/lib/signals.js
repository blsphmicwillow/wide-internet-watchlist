import { scoreItems } from "./watcher.js";
import { loadSubmissions, submissionToItem } from "./submissions.js";

export const FEEDS = [
  { id: "citizenlab", publisher: "Citizen Lab", url: "https://citizenlab.ca/feed/", kind: "research" },
  { id: "eff", publisher: "EFF", url: "https://www.eff.org/rss/updates.xml", kind: "advocacy" },
  { id: "therecord", publisher: "The Record", url: "https://therecord.media/feed", kind: "news" },
  { id: "accessnow", publisher: "Access Now", url: "https://www.accessnow.org/feed/", kind: "advocacy" },
  { id: "noyb", publisher: "noyb", url: "https://noyb.eu/en/rss", kind: "litigation" },
  { id: "privacyinternational", publisher: "Privacy International", url: "https://privacyinternational.org/rss.xml", kind: "research" },
  { id: "amnesty", publisher: "Amnesty International", url: "https://www.amnesty.org/en/latest/news/feed/", kind: "advocacy" },
  { id: "algorithmwatch", publisher: "AlgorithmWatch", url: "https://algorithmwatch.org/en/feed/", kind: "research" },
  { id: "lighthouse", publisher: "Lighthouse Reports", url: "https://www.lighthousereports.com/feed/", kind: "research" },
  { id: "edri", publisher: "EDRi", url: "https://edri.org/feed/", kind: "advocacy" },
];

export const CODES = [
  { code: "P01", title: "Mass biometric identification" },
  { code: "P02", title: "Population-scale social scoring" },
  { code: "P03", title: "Automated censorship at scale" },
  { code: "P04", title: "Export of repression technology" },
  { code: "P05", title: "Predictive policing" },
  { code: "P06", title: "Manipulative design and covert persuasion" },
  { code: "P07", title: "Secondary data exploitation" },
  { code: "P08", title: "Workplace and education surveillance" },
  { code: "P09", title: "Compelled insecurity" },
  { code: "P10", title: "Connectivity and service denial" },
  { code: "P11", title: "Coordinated inauthentic manipulation" },
];

// Term, weight. A weight of 2 marks a term specific enough to stand alone.
// A code is applied only when the summed weight reaches MIN_SCORE.
const TERMS = {
  P01: [
    ["facial recognition", 2], ["face recognition", 2], ["biometric", 2], ["clearview", 2],
    ["iris scan", 2], ["voiceprint", 2], ["gait recognition", 2], ["face scan", 2],
    ["facial", 1], ["fingerprint", 2],
  ],
  P02: [
    ["social credit", 2], ["social scoring", 2], ["social score", 2], ["risk scoring", 2],
    ["algorithmic scoring", 2], ["welfare algorithm", 2], ["benefits algorithm", 2],
    ["eligibility", 1], ["score", 1], ["scoring", 1], ["rating", 1],
  ],
  P03: [
    ["censorship", 2], ["content moderation", 2], ["removal order", 2], ["blocklist", 2],
    ["deplatform", 2], ["upload filter", 2], ["takedown", 1], ["moderation", 1],
    ["filtered", 1], ["blocked", 1], ["banned", 1],
  ],
  P04: [
    ["spyware", 2], ["pegasus", 2], ["intellexa", 2], ["nso group", 2], ["candiru", 2],
    ["mercenary", 2], ["surveillance technology", 2], ["surveillance export", 2],
    ["export licence", 2], ["export license", 2], ["zero-day", 2], ["surveillance", 1],
    ["export controls", 1], ["cyber weapon", 2],
  ],
  P05: [
    ["predictive policing", 2], ["recidivism", 2], ["algorithmic sentencing", 2],
    ["crime prediction", 2], ["risk assessment", 1], ["policing", 1], ["police", 1],
  ],
  P06: [
    ["dark pattern", 2], ["manipulative design", 2], ["deceptive design", 2],
    ["microtarget", 2], ["engagement algorithm", 2], ["recommendation algorithm", 2],
    ["addictive", 1], ["manipulat", 1], ["algorithm", 1], ["targeting", 1],
  ],
  P07: [
    ["data broker", 2], ["data brokering", 2], ["adtech", 2], ["data sharing", 1],
    ["location data", 2], ["data marketplace", 2], ["personal data", 1], ["privacy", 1],
    ["tracking", 1], ["cookies", 1], ["data protection", 1], ["gdpr", 1],
  ],
  P08: [
    ["worker surveillance", 2], ["employee monitoring", 2], ["bossware", 2],
    ["proctoring", 2], ["keystroke", 2], ["productivity monitoring", 2],
    ["workplace", 1], ["employee", 1], ["monitoring", 1], ["students", 1],
  ],
  P09: [
    ["encryption backdoor", 2], ["client-side scanning", 2], ["lawful intercept", 2],
    ["end-to-end encryption", 2], ["backdoor", 2], ["encryption", 1], ["intercept", 1],
    ["e2ee", 1],
  ],
  P10: [
    ["internet shutdown", 2], ["network shutdown", 2], ["connectivity disruption", 2],
    ["service denial", 2], ["throttling", 2], ["shutdown", 1], ["outage", 1],
    ["connectivity", 1],
  ],
  P11: [
    ["coordinated inauthentic", 2], ["bot network", 2], ["troll farm", 2],
    ["deepfake", 2], ["synthetic media", 2], ["influence operation", 2],
    ["disinformation", 1], ["misinformation", 1], ["inauthentic", 1], ["propaganda", 1],
  ],
};

const MIN_SCORE = 2;
const CACHE_TTL_MS = 10 * 60 * 1000;
const FETCH_TIMEOUT_MS = 9000;
const PER_FEED_LIMIT = 12;
const MAX_ITEMS = 60;

let cache = null;

function decodeEntities(input) {
  return String(input)
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function stripTags(input) {
  return decodeEntities(String(input).replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function pick(block, tags) {
  for (const tag of tags) {
    const cdata = new RegExp(`<${tag}[^>]*>\\s*<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>\\s*</${tag}>`, "i").exec(block);
    if (cdata) return stripTags(cdata[1]);
    const plain = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i").exec(block);
    if (plain) return stripTags(plain[1]);
  }
  return "";
}

function pickLink(block) {
  const alternate = /<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i.exec(block);
  if (alternate) return alternate[1];
  const rss = /<link>\s*(https?:\/\/[^<\s]+)\s*<\/link>/i.exec(block);
  if (rss) return decodeEntities(rss[1]);
  const guid = /<guid[^>]*>\s*(https?:\/\/[^<\s]+)\s*<\/guid>/i.exec(block);
  if (guid) return decodeEntities(guid[1]);
  const href = /<link[^>]*href=["']([^"']+)["'][^>]*>/i.exec(block);
  return href ? href[1] : "";
}

function parseDate(block) {
  const raw = pick(block, ["pubDate", "published", "updated", "dc:date"]);
  if (!raw) return null;
  const t = Date.parse(raw);
  return Number.isNaN(t) ? null : new Date(t).toISOString();
}

function parseFeed(xml, feed) {
  const blocks = xml.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) || [];
  const items = [];
  for (const block of blocks) {
    const title = pick(block, ["title"]);
    const url = pickLink(block);
    if (!title || !url) continue;
    items.push({
      title,
      url,
      publisher: feed.publisher,
      feedId: feed.id,
      feedKind: feed.kind,
      published: parseDate(block),
      summary: pick(block, ["description", "summary", "content:encoded"]).slice(0, 600),
    });
  }
  return items;
}

export function classify(item) {
  // Headlines are thin. Classify on the publisher's own summary as well,
  // but never republish that summary, and record where the match came from
  // so that summary-only tags can be marked as weaker in the ledger.
  const title = (item.title || "").toLowerCase();
  // Roundups mention every subject in the news that week. Their summaries
  // would tag them with half the registry, so they are read by headline only.
  const isRoundup = /(roundup|round-up|newsletter|digest|this week|weekly|edri-gram|annual report|briefing)/.test(title);
  const summary = isRoundup ? "" : (item.summary || "").toLowerCase();
  const scored = [];

  for (const [code, terms] of Object.entries(TERMS)) {
    let score = 0;
    let titleHits = 0;
    let specificHits = 0;
    const matched = [];
    for (const [term, weight] of terms) {
      const inTitle = title.includes(term);
      if (inTitle || summary.includes(term)) {
        score += weight;
        if (weight >= 2) specificHits += 1;
        if (inTitle) titleHits += 1;
        matched.push(term);
      }
    }
    // Generic words such as "privacy" or "police" describe the field, not the
    // practice. A code needs at least one term specific enough to stand alone.
    if (score >= MIN_SCORE && specificHits > 0) {
      scored.push({ code, score, matched, titleHits });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 2);
  return {
    codes: top.map((s) => s.code),
    matched: top.flatMap((s) => s.matched).slice(0, 4),
    matchIn: top.length && top.every((s) => s.titleHits === 0) ? "summary" : "title",
  };
}

async function loadFeed(feed) {
  const response = await fetch(feed.url, {
    headers: {
      "User-Agent": "WIW-SignalBot/0.1 (wide internet watchlist)",
      Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml",
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const xml = await response.text();
  const items = parseFeed(xml, feed);
  if (!items.length) throw new Error("no items in feed");
  return items.slice(0, PER_FEED_LIMIT);
}

export async function buildSignalFeed() {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) {
    return { ...cache.payload, cached: true };
  }

  const settled = await Promise.allSettled(FEEDS.map((feed) => loadFeed(feed)));
  const items = [];
  const status = [];

  settled.forEach((result, index) => {
    const feed = FEEDS[index];
    if (result.status === "fulfilled") {
      items.push(...result.value);
      status.push({ id: feed.id, publisher: feed.publisher, ok: true, count: result.value.length });
    } else {
      status.push({
        id: feed.id,
        publisher: feed.publisher,
        ok: false,
        count: 0,
        error: String(result.reason && result.reason.message ? result.reason.message : result.reason),
      });
    }
  });

  const seen = new Set();
  const unique = [];
  for (const item of items) {
    if (seen.has(item.url)) continue;
    seen.add(item.url);
    const tag = classify(item);
    // The summary stays on the object so The Watcher can read it. It is
    // removed again below, because it is never republished.
    unique.push({ ...item, codes: tag.codes, matched: tag.matched, matchIn: tag.matchIn });
  }

  // Submissions are read like any other item, then marked so the list can
  // show where they came from and so the scorer can refuse to let a site
  // verify itself.
  const submissions = await loadSubmissions();
  for (const entry of submissions.slice(-50)) {
    if (!entry || !entry.url) continue;
    const item = submissionToItem(entry);
    if (seen.has(item.url)) continue;
    seen.add(item.url);
    const tag = classify(item);
    unique.push({ ...item, codes: tag.codes, matched: tag.matched, matchIn: tag.matchIn, submitted: true });
  }

  const { items: scored, stats } = scoreItems(unique);
  const publishable = scored.map(({ summary, ...rest }) => rest);

  // Cleared items first, then flagged items, then newest. A feed of 60
  // chronologically sorted headlines buries the few that matter.
  const time = (item) => (item.published ? Date.parse(item.published) : 0);
  const order = (a, b) => {
    const ac = a.watcher.cleared ? 1 : 0;
    const bc = b.watcher.cleared ? 1 : 0;
    if (ac !== bc) return bc - ac;
    const af = a.codes.length ? 1 : 0;
    const bf = b.codes.length ? 1 : 0;
    if (af !== bf) return bf - af;
    return time(b) - time(a);
  };

  // Submissions keep a reserved seat, so a fresh batch of feeds cannot push
  // them out before anyone has read them.
  const feedItems = publishable.filter((item) => !item.submitted);
  const submittedItems = publishable.filter((item) => item.submitted);
  const reserved = Math.min(submittedItems.length, 10);
  const shownItems = [
    ...feedItems.slice(0, MAX_ITEMS - reserved),
    ...submittedItems.slice(0, reserved),
  ];
  shownItems.sort(order);

  const shownScores = shownItems.map((item) => item.watcher.score).sort((a, b) => a - b);
  const shown = {
    threshold: stats.threshold,
    read: shownItems.length,
    cleared: shownItems.filter((item) => item.watcher.cleared).length,
    median: shownScores.length ? shownScores[Math.floor(shownScores.length / 2)] : 0,
  };

  const publishers = FEEDS.map((feed) => {
    const mine = shownItems.filter((item) => item.feedId === feed.id);
    return {
      publisher: feed.publisher,
      kind: feed.kind,
      items: mine.length,
      cleared: mine.filter((item) => item.watcher.cleared).length,
    };
  });
  if (submittedItems.length) {
    publishers.push({
      publisher: "User Submitted",
      kind: "submission",
      items: submittedItems.length,
      cleared: submittedItems.filter((item) => item.watcher.cleared).length,
    });
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    ttlSeconds: CACHE_TTL_MS / 1000,
    note: "Headlines from public feeds, tagged by keyword and scored by The Watcher. A score describes the reporting around a claim. It cannot confirm the claim.",
    watcher: shown,
    publishers,
    items: shownItems,
    feeds: status,
    cached: false,
  };

  cache = { at: Date.now(), payload };
  return payload;
}
