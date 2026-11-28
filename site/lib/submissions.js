import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Visitor submissions live beside the other data, so the hourly refresh and
// the repository both carry them. They are published as rows, never as
// private notes, which is why the form says so before sending.

const here = dirname(fileURLToPath(import.meta.url));
export const SUBMISSIONS_FILE = join(here, "..", "data", "submissions.json");

export async function loadSubmissions() {
  const file = Bun.file(SUBMISSIONS_FILE);
  if (!(await file.exists())) return [];
  try {
    const list = await file.json();
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function hostOf(url) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return "submitted site";
  }
}

export function submissionToItem(entry) {
  const details = String(entry.details || "").trim();
  const firstLine = details.split(/\n/)[0].trim();
  const title = firstLine.length > 8 ? firstLine.slice(0, 140) : `Site submitted for review: ${hostOf(entry.url)}`;

  return {
    title,
    url: entry.url,
    publisher: hostOf(entry.url),
    feedId: "submission",
    feedKind: "submission",
    published: entry.receivedAt || new Date().toISOString(),
    summary: details,
  };
}
