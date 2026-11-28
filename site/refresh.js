import { createHash } from "node:crypto";
import { readFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSignalFeed } from "./lib/signals.js";

// Rebuilds the static snapshot the site falls back to when live aggregation
// fails. Run by the scheduled workflow; safe to run by hand.

const here = dirname(fileURLToPath(import.meta.url));
const target = join(here, "data", "signals.json");

const payload = await buildSignalFeed();
const ok = payload.feeds.filter((feed) => feed.ok).length;

if (ok < Math.ceil(payload.feeds.length / 2)) {
  console.error(`Only ${ok} of ${payload.feeds.length} feeds responded. Keeping the previous snapshot.`);
  for (const feed of payload.feeds.filter((f) => !f.ok)) {
    console.error(`  ${feed.publisher}: ${feed.error}`);
  }
  process.exit(1);
}

const hash = createHash("sha256")
  .update(JSON.stringify({ items: payload.items, watcher: payload.watcher, publishers: payload.publishers }))
  .digest("hex")
  .slice(0, 16);

let previous = null;
try {
  previous = JSON.parse(await readFile(target, "utf8"));
} catch {
  previous = null;
}

if (previous && previous.hash === hash) {
  console.log(`No change across ${payload.items.length} items. Snapshot left as is.`);
  process.exit(0);
}

const snapshot = {
  generatedAt: payload.generatedAt,
  snapshot: true,
  hash,
  watcher: payload.watcher,
  publishers: payload.publishers,
  items: payload.items,
  feeds: payload.feeds,
};

await mkdir(dirname(target), { recursive: true });
await Bun.write(target, `${JSON.stringify(snapshot, null, 2)}\n`);

console.log(
  `Wrote ${snapshot.items.length} items from ${ok}/${payload.feeds.length} feeds, hash ${hash}.`,
);
