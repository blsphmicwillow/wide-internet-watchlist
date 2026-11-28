import { buildSignalFeed, classify } from "./lib/signals.js";
import { SUBMISSIONS_FILE, submissionToItem } from "./lib/submissions.js";
import { scoreItem } from "./lib/watcher.js";

const STATIC_FILES = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/styles.css", ["styles.css", "text/css; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/data/signals.json", ["data/signals.json", "application/json; charset=utf-8"]],
  ["/data/sources.json", ["data/sources.json", "application/json; charset=utf-8"]],
]);

const ROOT = new URL(".", import.meta.url).pathname;

const PORT = Number(process.env.WIW_PORT || 8788);

// Five submissions an hour per address. The site is local, so this is mostly
// a guard against a form-filling loop rather than a real abuse control.
const recent = new Map();

function allow(key) {
  const now = Date.now();
  const list = (recent.get(key) || []).filter((t) => now - t < 3600000);
  if (list.length >= 5) return false;
  list.push(now);
  recent.set(key, list);
  return true;
}

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: PORT,
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/api/submit") {
      if (request.method !== "POST") {
        return Response.json({ error: "POST only." }, { status: 405 });
      }

      const ip = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
      if (!allow(ip)) {
        return Response.json({ error: "Too many submissions. Try again in an hour." }, { status: 429 });
      }

      let body = null;
      try {
        body = await request.json();
      } catch {
        return Response.json({ error: "Send JSON." }, { status: 400 });
      }

      // A filled honeypot gets the success response and is dropped.
      if (body && body.website) return Response.json({ ok: true }, { status: 201 });

      const clean = (value, max) => String(value ?? "").trim().slice(0, max);
      const site = clean(body.url, 500);
      const details = clean(body.details, 2000);

      if (!/^https?:\/\/[^\s/]+\.[^\s]+/i.test(site)) {
        return Response.json({ error: "That address does not look like a URL." }, { status: 400 });
      }
      if (details.length < 10) {
        return Response.json({ error: "Add a sentence about what to review." }, { status: 400 });
      }
      const file = Bun.file(SUBMISSIONS_FILE);
      let inbox = [];
      if (await file.exists()) {
        try {
          inbox = await file.json();
        } catch {
          inbox = [];
        }
      }
      const entry = {
        id: crypto.randomUUID(),
        receivedAt: new Date().toISOString(),
        url: site,
        details,
      };
      inbox.push(entry);
      await Bun.write(SUBMISSIONS_FILE, `${JSON.stringify(inbox, null, 2)}\n`);

      // Read it immediately so the sender learns what the score is. The next
      // refresh scores it again alongside the feeds, where corroboration can
      // change the number.
      const item = submissionToItem(entry);
      const tag = classify(item);
      const reading = scoreItem({ ...item, ...tag }, []);

      return Response.json({ ok: true, score: reading.score }, { status: 201 });
    }

    if (url.pathname === "/api/signals") {
      try {
        const payload = await buildSignalFeed();
        return Response.json(payload, {
          headers: { "Cache-Control": "public, max-age=300" },
        });
      } catch (error) {
        const snapshot = Bun.file(ROOT + "data/signals.json");
        if (await snapshot.exists()) {
          try {
            const body = await snapshot.json();
            return Response.json(
              { ...body, snapshot: true },
              { headers: { "Cache-Control": "public, max-age=60" } },
            );
          } catch {
            /* fall through */
          }
        }
        return Response.json(
          { error: "feed aggregation failed", detail: String(error) },
          { status: 502 },
        );
      }
    }

    const entry = STATIC_FILES.get(url.pathname);
    if (!entry) return new Response("Not found", { status: 404 });

    const file = Bun.file(ROOT + entry[0]);
    if (!(await file.exists())) return new Response("Not found", { status: 404 });

    return new Response(file, {
      headers: {
        "Content-Type": entry[1],
        "X-Content-Type-Options": "nosniff",
      },
    });
  },
});

console.log(`WIW site running at http://127.0.0.1:${server.port}`);
