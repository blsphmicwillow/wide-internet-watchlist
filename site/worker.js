import { buildSignalFeed } from "./lib/signals.js";

// Cloudflare Worker entry point. Static assets are served from env.ASSETS,
// API routes are handled here first. Not exercised by the local Bun server.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/signals") {
      try {
        const payload = await buildSignalFeed();
        return Response.json(payload, {
          headers: { "Cache-Control": "public, max-age=300" },
        });
      } catch (error) {
        return Response.json(
          { error: "feed aggregation failed", detail: String(error) },
          { status: 502 },
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};
