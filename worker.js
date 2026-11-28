/* Cloudflare entry point: serves the website files, and runs the secure
   checkout at /api/checkout (see functions/api/checkout.js). */
import { onRequestPost } from "./functions/api/checkout.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Google Search Console verification file (keep it, so the site stays verified)
    if (url.pathname === "/googlec3798660403f48a7.html") {
      return new Response("google-site-verification: googlec3798660403f48a7.html", { headers: { "content-type": "text/html; charset=utf-8" } });
    }
    if (url.pathname === "/api/checkout") {
      if (request.method === "POST") return onRequestPost({ request, env });
      return new Response(JSON.stringify({ error: "Use POST." }), { status: 405, headers: { "content-type": "application/json" } });
    }
    return env.ASSETS.fetch(request);
  }
};
