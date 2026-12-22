import type { IModelCall, IModelReply } from "#api-tests/model/model.interfaces";

const replies: IModelReply[] = [];
const calls: IModelCall[] = [];

function toStream(delta: object, reason: string): string {
  const chunks = [
    { choices: [{ index: 0, delta, finish_reason: null }] },
    { choices: [{ index: 0, delta: {}, finish_reason: reason }] },
  ];
  const events = chunks.map((chunk) =>
    JSON.stringify({
      id: "reply",
      object: "chat.completion.chunk",
      created: 1,
      model: "m",
      ...chunk,
    }),
  );
  return [...events, "[DONE]"].map((event) => `data: ${event}\n\n`).join("");
}

export async function answerModelCall(request: Request): Promise<Response> {
  const call: IModelCall = JSON.parse(await request.text());
  calls.push(call);
  const { status = 200, body } = replies.shift() ?? { status: 500, body: "No scripted reply" };
  return new Response(body, { status, headers: { "content-type": "text/event-stream" } });
}

export function scriptModel(...next: IModelReply[]): IModelCall[] {
  replies.splice(0, replies.length, ...next);
  calls.length = 0;
  return calls;
}

export function textReply(content: string): IModelReply {
  return { body: toStream({ role: "assistant", content }, "stop") };
}

export function toolReply(name: string, input: object): IModelReply {
  const call = {
    index: 0,
    id: crypto.randomUUID(),
    type: "function",
    function: { name, arguments: JSON.stringify(input) },
  };
  return { body: toStream({ role: "assistant", content: "", tool_calls: [call] }, "tool_calls") };
}
