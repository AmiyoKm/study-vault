import { convertToModelMessages, isStepCount, pruneMessages, streamText } from "ai";

import type {
  IAnswerDependencies,
  IAnswerRequest,
} from "#api/modules/chat/application/answer/answer.interfaces";
import {
  ANSWER_STEPS_MAX,
  ANSWER_TOKENS_MAX,
  MODEL_MESSAGES_MAX,
} from "#api/modules/chat/domain/answer/answer.constants";
import {
  buildInstructions,
  buildLastRequest,
} from "#api/modules/chat/domain/answer/answer.helpers";
import { describeError } from "#api/modules/chat/domain/chat/chat.helpers";

export async function answerQuestion(
  { library, model, tools }: IAnswerDependencies,
  { slug, anchor, selection, askedAt, messages, abortSignal }: IAnswerRequest,
): Promise<Response> {
  const [outline, section, history] = await Promise.all([
    library.findOutline(slug),
    library.findSection(slug, anchor),
    convertToModelMessages(messages.slice(-MODEL_MESSAGES_MAX), { tools }),
  ]);
  const result = streamText({
    model,
    tools,
    instructions: buildInstructions({ outline, section, selection, askedAt }),
    messages: pruneMessages({
      messages: history,
      reasoning: "before-last-message",
      toolCalls: "before-last-2-messages",
    }),
    maxOutputTokens: ANSWER_TOKENS_MAX,
    stopWhen: isStepCount(ANSWER_STEPS_MAX),
    prepareStep: ({ stepNumber, steps }) => {
      if (stepNumber < ANSWER_STEPS_MAX - 1) {
        return {};
      }
      const outputs = steps.flatMap(({ toolResults }) => toolResults).map(({ output }) => output);
      return {
        activeTools: [],
        messages: [
          ...pruneMessages({ messages: history, reasoning: "all", toolCalls: "all" }),
          { role: "user", content: buildLastRequest(outputs) },
        ],
        reasoning: "none",
      };
    },
    ...(abortSignal && { abortSignal }),
  });
  return result.toUIMessageStreamResponse({
    onError: (error) => {
      console.error(error);
      return describeError(error);
    },
  });
}
