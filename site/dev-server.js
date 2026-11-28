import { buildSignalFeed } from "./lib/signals.js";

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

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: PORT,
  async fetch(request) {
    const url = new URL(request.url);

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
