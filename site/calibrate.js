import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Measures The Watcher against a hand-labelled sample. Run after refresh.js:
// it reads the current snapshot and site/data/calibration.json, reports the
// confusion at the live threshold, then scans nearby thresholds so a change
// can be argued with numbers rather than taste.

const here = dirname(fileURLToPath(import.meta.url));
const snapshot = await Bun.file(join(here, "data", "signals.json")).json();
const calibration = await Bun.file(join(here, "data", "calibration.json")).json();

const labelled = [];
for (const entry of calibration.labels) {
  const item = snapshot.items.find((candidate) => candidate.title.startsWith(entry.match));
  if (!item) {
    console.log(`  missing: ${entry.match}`);
    continue;
  }
  labelled.push({ item, label: entry.label, why: entry.why, title: item.title });
}

function measure(threshold) {
  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;
  const wrong = [];

  for (const { item, label, why } of labelled) {
    const watcher = item.watcher;
    const predicted = watcher.score >= threshold && watcher.gate;
    if (predicted && label) tp += 1;
    else if (predicted && !label) {
      fp += 1;
      wrong.push({ kind: "false positive", title: item.title, score: watcher.score, why });
    } else if (!predicted && label) {
      fn += 1;
      wrong.push({ kind: "missed", title: item.title, score: watcher.score, why });
    } else tn += 1;
  }

  const total = labelled.length;
  return {
    threshold,
    tp,
    fp,
    fn,
    tn,
    agreement: Number(((tp + tn) / total).toFixed(3)),
    precision: tp + fp ? Number((tp / (tp + fp)).toFixed(3)) : null,
    recall: tp + fn ? Number((tp / (tp + fn)).toFixed(3)) : null,
    wrong,
  };
}

const current = measure(snapshot.watcher.threshold);
console.log(`Calibration sample: ${labelled.length} items, ${labelled.filter((entry) => entry.label).length} labelled as belonging`);
console.log(`At ${current.threshold}: agreement ${(current.agreement * 100).toFixed(1)}%, precision ${current.precision}, recall ${current.recall}`);
console.log(`  true ${current.tp}, false in ${current.fp}, missed ${current.fn}, true out ${current.tn}`);
for (const entry of current.wrong) {
  console.log(`  ${entry.kind}: ${entry.score} ${entry.title.slice(0, 64)} (${entry.why})`);
}

const scan = [];
for (let threshold = 40; threshold <= 70; threshold += 1) scan.push(measure(threshold));
const best = scan.reduce((a, b) => (b.agreement > a.agreement ? b : a));
console.log(`Best agreement on this sample: ${(best.agreement * 100).toFixed(1)}% at ${best.threshold} (precision ${best.precision}, recall ${best.recall})`);

// A threshold picked because it wins on the sample is fitted to the sample.
// Reported separately so the live threshold is not quietly moved to win.
const report = {
  checkedAt: new Date().toISOString(),
  sample: labelled.length,
  positives: labelled.filter((entry) => entry.label).length,
  live: { ...current, wrong: current.wrong },
  bestOnSample: { ...best, wrong: best.wrong },
  scan: scan.map(({ threshold, agreement, precision, recall }) => ({ threshold, agreement, precision, recall })),
};

await Bun.write(join(here, "data", "calibration-report.json"), `${JSON.stringify(report, null, 2)}\n`);
console.log("Report written to site/data/calibration-report.json");
