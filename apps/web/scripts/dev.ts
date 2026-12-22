import { serve } from "bun";

import app from "../index.html";

const PORT = 4173;
const API_ORIGIN = "http://localhost:8787";

const server = serve({
  port: PORT,
  development: { hmr: true, console: true },
  routes: {
    "/api/*": (request) => {
      const { pathname, search } = new URL(request.url);
      return fetch(new Request(`${API_ORIGIN}${pathname}${search}`, request));
    },
    "/*": app,
  },
});

console.info(`Web: ${server.url}`);
