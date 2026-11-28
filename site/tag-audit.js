import { createHash } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSignalFeed, classify } from "./lib/signals.js";

// Two jobs. First, run the tagger against a hand-labelled fixture set so a
// change in the term lists cannot silently degrade precision. Second, audit
// the live feed and record how many tags rest only on the publisher's summary
// rather than the headline.

const here = dirname(fileURLToPath(import.meta.url));
const target = join(here, "data", "tag-audit.json");

// Each fixture is a headline with the codes a reader would accept.
// An empty expectation means the item should not be tagged at all.
const FIXTURES = [
  { title: "Police deploy facial recognition at stadium entrances", expect: ["P01"] },
  { title: "Clearview AI fined over biometric database", expect: ["P01"] },
  { title: "Government approves spyware export licence to foreign agency", expect: ["P04"] },
  { title: "Pegasus found on the phone of a jailed journalist", expect: ["P04"] },
  { title: "Mobile internet shutdown enters its third week", expect: ["P10"] },
  { title: "Schools install exam proctoring software without telling parents", expect: ["P08"] },
  { title: "Warehouse workers tracked by keystroke logging and cameras", expect: ["P08"] },
  { title: "Social credit system expands to travel bookings", expect: ["P02"] },
  { title: "Regulator finds dark patterns in the cancellation flow", expect: ["P06"] },
  { title: "Data broker sells location data drawn from weather apps", expect: ["P07"] },
  { title: "Ministry demands an encryption backdoor for messaging apps", expect: ["P09"] },
  { title: "Bot network pushed false claims before the election", expect: ["P11"] },
  { title: "City police begin a predictive policing pilot", expect: ["P05"] },
  { title: "Platform publishes its content moderation report", expect: ["P03"] },
  { title: "Chipmaker opens a new office in Berlin", expect: [] },
  { title: "Our holiday gift guide for privacy tools", expect: [] },
  { title: "Earthquake kills thousands along the coast", expect: [] },
  { title: "Court settles a patent dispute between camera makers", expect: [] },
  { title: "Museum opens a new gallery", expect: [] },
  { title: "Football club signs a new striker", expect: [] },
];

function checkFixture(fixture) {
  const { codes } = classify({ title: fixture.title, summary: "" });
  const top = codes[0] || null;
  const ok = fixture.expect.length ? fixture.expect.includes(top) : top === null;
  return { title: fixture.title, expect: fixture.expect.join(",") || "none", got: top || "none", ok };
}

const fixtureResults = FIXTURES.map(checkFixture);
const correct = fixtureResults.filter((f) => f.ok).length;
const precision = correct / fixtureResults.length;

console.log("Fixture audit");
for (const result of fixtureResults.filter((f) => !f.ok)) {
  console.log(`  MISS expected ${result.expect}, got ${result.got}: ${result.title}`);
}
console.log(`  ${correct}/${fixtureResults.length} fixtures tagged as a reader would (${(precision * 100).toFixed(1)}%)`);

let live = null;
try {
  const payload = await buildSignalFeed();
  const tagged = payload.items.filter((item) => item.codes.length);
  const summaryOnly = tagged.filter((item) => item.matchIn === "summary");
  const share = tagged.length ? summaryOnly.length / tagged.length : 0;

  live = {
    items: payload.items.length,
    tagged: tagged.length,
    summaryOnly: summaryOnly.length,
    summaryOnlyShare: Number(share.toFixed(3)),
    examples: summaryOnly.slice(0, 8).map((item) => ({
      codes: item.codes,
      publisher: item.publisher,
      title: item.title,
      matched: item.matched,
    })),
    feedsOk: payload.feeds.filter((feed) => feed.ok).length,
    feeds: payload.feeds.length,
  };

  console.log("Live audit");
  console.log(`  ${live.tagged}/${live.items} items tagged, ${live.summaryOnly} from the summary alone (${(share * 100).toFixed(0)}%)`);
  for (const example of live.examples.slice(0, 5)) {
    console.log(`  weak ${example.codes.join("+")} ${example.publisher}: ${example.title.slice(0, 70)}`);
  }
} catch (error) {
  console.log(`Live audit skipped: ${String(error.message || error)}`);
}

const report = {
  checkedAt: new Date().toISOString(),
  fixtures: {
    total: fixtureResults.length,
    correct,
    precision: Number(precision.toFixed(3)),
    misses: fixtureResults.filter((f) => !f.ok),
  },
  live,
  hash: createHash("sha256")
    .update(JSON.stringify({ fixtures: correct, live: live && { ...live, examples: undefined } }))
    .digest("hex")
    .slice(0, 16),
};

// The timestamp changes every run, so the file is only rewritten when the
// findings change. Otherwise the hourly job would commit pure noise.
let previous = null;
try {
  previous = await Bun.file(target).json();
} catch {
  previous = null;
}

if (previous && previous.hash === report.hash) {
  console.log("No change since the last audit.");
} else {
  await mkdir(join(here, "data"), { recursive: true });
  await Bun.write(target, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`Report written, hash ${report.hash}.`);
}

if (precision < 0.9) {
  console.error(`Fixture precision below 90% (${(precision * 100).toFixed(1)}%). Review the term lists.`);
  process.exit(1);
}
