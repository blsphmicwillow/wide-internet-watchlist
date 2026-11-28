import { buildSignalFeed } from "./lib/signals.js";

// Cloudflare Worker entry point. Static assets are served from env.ASSETS,
// API routes are handled here first. Not exercised by the local Bun server.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/submit") {
      // The static Worker has no storage binding, so submissions are only
      // accepted by the local server. Say so instead of failing silently.
      return Response.json(
        { error: "Submissions are not open on this deployment." },
        { status: 501 },
      );
    }

    if (url.pathname === "/api/signals") {
      try {
        const payload = await buildSignalFeed();
        return Response.json(payload, {
          headers: { "Cache-Control": "public, max-age=300" },
        });
      } catch (error) {
        const snapshot = await env.ASSETS.fetch(new URL("/data/signals.json", url));
        if (snapshot.ok) {
          const body = await snapshot.json();
          return Response.json(
            { ...body, snapshot: true },
            { headers: { "Cache-Control": "public, max-age=60" } },
          );
        }
        return Response.json(
          { error: "feed aggregation failed", detail: String(error) },
          { status: 502 },
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};
