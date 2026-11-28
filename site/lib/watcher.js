// The Watcher scores every collected item from 0 to 100. It reads the
// headline, the publisher's own summary, and how the item sits against the
// rest of the feed. It does not fetch the article, and it cannot tell whether
// the claim is true. What it measures is whether the claim arrives with the
// marks of a checkable record: a document, a named institution, a number,
// independent repetition, a publisher that shows its work.

export const WATCHER = {
  name: "The Watcher",
  threshold: 50,
};

const SOURCE_TIER = {
  submission: { points: 6, label: "User submission" },
  research: { points: 25, label: "Research organisation" },
  litigation: { points: 22, label: "Litigation outlet" },
  advocacy: { points: 18, label: "Advocacy organisation" },
  news: { points: 15, label: "Established newsroom" },
};

const LEGAL = /\b(court|judge|judgment|judgement|ruling|verdict|filing|filed|lawsuit|litigation|settlement|tribunal|appeal|testimony)\b/;
const REGULATORY = /\b(regulator|regulatory|authority|commission|fine|fined|penalty|audit|order|inspection)\b/;
const DOCUMENTARY = /\b(documents?|records?|contracts?|procurement|licence|license|leak|leaked|revealed|disclosure|filing|report)\b/;
const TECHNICAL = /\b(forensic|measured|measurement|dataset|analysis|analysed|analyzed|tested|study|methodology)\b/;
const PROMOTION = /\b(press release|announces?|unveils?|webinar|podcast|interview|opinion|editorial|newsletter|roundup|round-up|digest|gram|annual report|gift guide)\b/;
const HEDGE = /\b(allegedly|reportedly|claims?|accused|suspected|may have|could have)\b/g;

const STOP = new Set([
  "the", "and", "for", "that", "with", "from", "this", "have", "has", "are", "was", "were",
  "will", "would", "could", "should", "into", "over", "after", "before", "about", "their",
  "they", "them", "than", "then", "when", "what", "which", "while", "your", "you", "not",
  "but", "its", "his", "her", "our", "who", "why", "how", "new", "now", "out", "off", "all",
  "more", "most", "can", "say", "says", "said", "one", "two", "it", "on", "in", "of", "to",
]);

function tokens(title) {
  return (title || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 3 && !STOP.has(word));
}

// Near-duplicate headlines from different publishers. Overlap coefficient
// rather than Jaccard, because one outlet often writes a shorter headline.
function sameStory(a, b) {
  if (a.publisher === b.publisher) return false;
  const left = new Set(tokens(a.title));
  const right = new Set(tokens(b.title));
  if (!left.size || !right.size) return false;
  let shared = 0;
  for (const word of left) if (right.has(word)) shared += 1;
  return shared / Math.min(left.size, right.size) >= 0.6;
}

function ageInDays(published) {
  if (!published) return null;
  const t = Date.parse(published);
  if (Number.isNaN(t)) return null;
  return (Date.now() - t) / 86400000;
}

export function scoreItem(item, peers = []) {
  const title = (item.title || "").toLowerCase();
  const text = `${title} ${(item.summary || "").toLowerCase()}`;
  const reasons = [];
  let score = 0;

  const add = (label, delta) => {
    if (!delta) return;
    score += delta;
    reasons.push({ label, delta });
  };

  const tier = SOURCE_TIER[item.feedKind];
  if (tier) add(tier.label, tier.points);

  let documentary = null;
  if (LEGAL.test(text)) documentary = ["Court or legal record", 25];
  else if (REGULATORY.test(text)) documentary = ["Regulatory finding", 20];
  else if (DOCUMENTARY.test(text)) documentary = ["Documents or records", 20];
  else if (TECHNICAL.test(text)) documentary = ["Technical or research work", 15];
  // A summary is the publisher's own framing. Document language in a summary
  // counts in full only for research and litigation publishers, whose output
  // is the document. For others it counts half, and cannot open the gate.
  const documentaryInTitle =
    LEGAL.test(title) || REGULATORY.test(title) || DOCUMENTARY.test(title) || TECHNICAL.test(title);
  const documentaryCounts =
    Boolean(documentary) && (documentaryInTitle || item.feedKind === "research" || item.feedKind === "litigation");
  if (documentary) add(documentary[0], documentaryCounts ? documentary[1] : Math.round(documentary[1] * 0.5));

  const corroborating = peers.filter((peer) => sameStory(item, peer));
  if (corroborating.length >= 2) add(`${corroborating.length} independent publishers`, 20);
  else if (corroborating.length === 1) add("Independent corroboration", 14);

  const codes = item.codes || [];
  if (codes.length >= 2) add("Two practices matched", 15);
  else if (codes.length === 1) add("Practice matched", 10);

  if (/\d/.test(title)) add("Named figures", 8);
  if (/(€|\$|£|\bmillion\b|\bbillion\b|\bpercent\b|%)/.test(title)) add("Quantified claim", 7);

  const age = ageInDays(item.published);
  if (age !== null && age <= 2) add("Published in the last two days", 10);
  else if (age !== null && age <= 7) add("Published this week", 7);
  else if (age !== null && age <= 30) add("Published this month", 4);

  const hedges = (text.match(HEDGE) || []).length;
  if (hedges) add("Hedged language", -Math.min(8, hedges * 4));

  const promotion =
    PROMOTION.test(title) ||
    /\b(press release|sponsored|in partnership with|our new|our own|we are proud)\b/.test(text);
  if (promotion) add("Promotional framing", -15);

  // A vendor announcement can carry documentary words in its own blurb. If
  // the document language exists only outside the headline, and the piece is
  // promotional, the words are the subject describing itself.
  const selfPromotional = promotion && Boolean(documentary) && !documentaryInTitle;
  if (selfPromotional) add("Documents appear only in its own promotion", -12);

  if (item.matchIn === "summary") add("Tag matched in summary only", -5);

  score = Math.max(0, Math.min(100, Math.round(score)));

  // A submission is one person's claim about a site. It cannot verify itself:
  // until another publisher carries the same story, the score is held below
  // the threshold, however documented the description reads.
  const submittedItem = item.feedKind === "submission";
  const limited = submittedItem && corroborating.length === 0;
  if (limited) score = Math.min(score, WATCHER.threshold - 1);

  // A good publisher and a number are not evidence of a document. To leave
  // the open pool an item needs one documentary signal, or a second publisher.
  const gate = documentaryCounts || corroborating.length > 0;
  return {
    score,
    reasons,
    corroborating: corroborating.length,
    documentary: documentaryCounts,
    promotional: selfPromotional,
    submitted: submittedItem,
    limited,
    gate,
    cleared: score >= WATCHER.threshold && gate,
  };
}

export function scoreItems(items) {
  const scored = items.map((item) => ({ ...item, watcher: scoreItem(item, items) }));
  const read = scored.length;
  const cleared = scored.filter((item) => item.watcher.cleared).length;
  const scores = scored.map((item) => item.watcher.score).sort((a, b) => a - b);
  const median = scores.length ? scores[Math.floor(scores.length / 2)] : 0;

  return {
    items: scored,
    stats: { threshold: WATCHER.threshold, read, cleared, median },
  };
}
