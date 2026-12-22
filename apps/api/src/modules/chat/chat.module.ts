import { AIChatAgent, type OnChatMessageOptions } from "@cloudflare/ai-chat";
import { Value } from "@sinclair/typebox/value";
import { getAgentByName } from "agents";
import { createAI } from "agents/models/ai-sdk";

import { answerQuestion } from "#api/modules/chat/application/answer/answer-question.use-case";
import { STORED_MESSAGES_MAX } from "#api/modules/chat/domain/chat/chat.constants";
import { EChatErrors } from "#api/modules/chat/domain/chat/chat.enums";
import { ChatError } from "#api/modules/chat/domain/chat/chat.errors";
import { waitForDestroy } from "#api/modules/chat/domain/chat/chat.helpers";
import { chatRequest } from "#api/modules/chat/infrastructure/chat/chat.schema";
import { chatLibrary } from "#api/modules/chat/infrastructure/library/library.client";
import { createChatTools } from "#api/modules/chat/infrastructure/tool/tool.factory";
import { tavilySearch } from "#api/modules/chat/infrastructure/web/web.client";
import { bindings } from "#api/shared/bindings/bindings.client";
import { readIsoTime } from "#api/shared/date/date.helpers";

export async function clearChat(slug: string): Promise<void> {
  const agent = await getAgentByName(bindings.ChatAgent, slug);
  await waitForDestroy(agent.destroy());
}

export class ChatAgent extends AIChatAgent<Cloudflare.Env> {
  override maxPersistedMessages = STORED_MESSAGES_MAX;

  override async onChatMessage(
    _onFinish: unknown,
    { body, abortSignal }: Partial<OnChatMessageOptions> = {},
  ): Promise<Response> {
    if (!Value.Check(chatRequest, body)) {
      throw new ChatError(EChatErrors.INVALID_REQUEST);
    }
    const { model, anchor, selection } = body;
    const createModel = createAI({ binding: this.env.AI });
    const tools = createChatTools(chatLibrary, tavilySearch, this.env.AI);
    return await answerQuestion(
      { library: chatLibrary, model: createModel(model, { sessionAffinity: this.name }), tools },
      {
        slug: this.name,
        anchor,
        selection,
        askedAt: readIsoTime(),
        messages: this.messages,
        abortSignal,
      },
    );
  }
}
