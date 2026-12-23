import { type BunRequest, build, file, type Server, type ServerWebSocket, serve } from "bun";

import app from "../index.html";

const ROOT = `${import.meta.dir}/..`;
const PORT = 4173;
const NORMAL_CLOSURE = 1000;
const API_ORIGIN = "http://localhost:8787";

async function sendWorker(): Promise<Response> {
  const { outputs } = await build({ entrypoints: [`${ROOT}/worker/push.ts`] });
  return new Response(outputs[0]);
}

function proxy(request: BunRequest): Promise<Response> {
  const { pathname, search } = new URL(request.url);
  const proxied = new Request(`${API_ORIGIN}${pathname}${search}`, request);
  proxied.headers.set("accept-encoding", "identity");
  return fetch(proxied);
}

interface ISocketData {
  upstream: WebSocket;
}

function proxyAgent(request: BunRequest, bun: Server<ISocketData>): Promise<Response> | undefined {
  if (request.headers.get("upgrade") !== "websocket") {
    return proxy(request);
  }
  const { pathname, search } = new URL(request.url);
  const upstream = new WebSocket(`${API_ORIGIN}${pathname}${search}`);
  bun.upgrade(request, { data: { upstream } });
  return undefined;
}

function openSocket(socket: ServerWebSocket<ISocketData>): void {
  const { upstream } = socket.data;
  upstream.addEventListener("message", ({ data }) => socket.send(data));
  upstream.addEventListener("close", ({ reason }) => socket.close(NORMAL_CLOSURE, reason));
}

async function sendUpstream(
  { data: { upstream } }: ServerWebSocket<ISocketData>,
  message: string | Buffer<ArrayBuffer>,
): Promise<void> {
  if (upstream.readyState === WebSocket.CONNECTING) {
    await new Promise((resolve) => {
      upstream.addEventListener("open", resolve, { once: true });
    });
  }
  upstream.send(message);
}

const server = serve<ISocketData>({
  port: PORT,
  development: { hmr: false, console: true },
  routes: {
    "/api/*": proxy,
    "/c/*": proxy,
    "/media/*": proxy,
    "/agents/*": proxyAgent,
    "/push.js": sendWorker,
    "/icon-192.png": file(`${ROOT}/public/icon-192.png`),
    "/icon-512.png": file(`${ROOT}/public/icon-512.png`),
    "/*": app,
  },
  websocket: {
    open: openSocket,
    message: sendUpstream,
    close: ({ data: { upstream } }) => upstream.close(),
  },
});

console.info(`Web: ${server.url}`);
