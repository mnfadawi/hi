/* Cloudflare entry point: serves the website files, and runs the secure
   checkout at /api/checkout (see functions/api/checkout.js). */
import { onRequestPost } from "./functions/api/checkout.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/checkout") {
      if (request.method === "POST") return onRequestPost({ request, env });
      return new Response(JSON.stringify({ error: "Use POST." }), { status: 405, headers: { "content-type": "application/json" } });
    }
    return env.ASSETS.fetch(request);
  }
};
