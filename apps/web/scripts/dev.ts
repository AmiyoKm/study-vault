import { type BunRequest, serve } from "bun";

import app from "../index.html";

const PORT = 4173;
const API_ORIGIN = "http://localhost:8787";

function proxy(request: BunRequest): Promise<Response> {
  const { pathname, search } = new URL(request.url);
  const proxied = new Request(`${API_ORIGIN}${pathname}${search}`, request);
  proxied.headers.set("accept-encoding", "identity");
  return fetch(proxied);
}

const server = serve({
  port: PORT,
  development: { hmr: false, console: true },
  routes: {
    "/api/*": proxy,
    "/c/*": proxy,
    "/media/*": proxy,
    "/*": app,
  },
});

console.info(`Web: ${server.url}`);
