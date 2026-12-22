import type { IChatClientEnv, IChatFrame } from "#api-tests/chat-client/chat-client.interfaces";

function collectAnswer(webSocket: WebSocket, id: string): Promise<IChatFrame[]> {
  const frames: IChatFrame[] = [];
  const { promise, resolve } = Promise.withResolvers<IChatFrame[]>();
  webSocket.addEventListener("message", ({ data }) => {
    const frame: IChatFrame = JSON.parse(String(data));
    if (frame.type !== "cf_agent_use_chat_response" || frame.id !== id) {
      return;
    }
    frames.push(frame);
    if (frame.done) {
      resolve(frames);
    }
  });
  return promise;
}

export default {
  async fetch(request, env) {
    const headers = new Headers(request.headers);
    headers.set("upgrade", "websocket");
    const response = await env.VAULT.fetch(request.url, { headers });
    const { webSocket } = response;
    if (!webSocket) {
      return response;
    }
    const id = crypto.randomUUID();
    const answer = collectAnswer(webSocket, id);
    webSocket.accept();
    const init = { method: "POST", body: await request.text() };
    webSocket.send(JSON.stringify({ type: "cf_agent_use_chat_request", id, init }));
    const frames = await answer;
    webSocket.close();
    return Response.json(frames);
  },
} satisfies ExportedHandler<IChatClientEnv>;
