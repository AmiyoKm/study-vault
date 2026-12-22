import { convertToModelMessages, isStepCount, pruneMessages, streamText } from "ai";

import type {
  IAnswerDependencies,
  IAnswerRequest,
} from "#api/modules/chat/application/answer/answer.interfaces";
import {
  ANSWER_STEPS_MAX,
  MODEL_MESSAGES_MAX,
} from "#api/modules/chat/domain/answer/answer.constants";
import { buildInstructions } from "#api/modules/chat/domain/answer/answer.helpers";
import { describeError } from "#api/modules/chat/domain/chat/chat.helpers";

export async function answerQuestion(
  { library, model, tools }: IAnswerDependencies,
  { slug, anchor, selection, messages, abortSignal }: IAnswerRequest,
): Promise<Response> {
  const [outline, section, history] = await Promise.all([
    library.findOutline(slug),
    library.findSection(slug, anchor),
    convertToModelMessages(messages.slice(-MODEL_MESSAGES_MAX), { tools }),
  ]);
  const result = streamText({
    model,
    tools,
    instructions: buildInstructions({ outline, section, selection }),
    messages: pruneMessages({
      messages: history,
      reasoning: "before-last-message",
      toolCalls: "before-last-2-messages",
    }),
    stopWhen: isStepCount(ANSWER_STEPS_MAX),
    ...(abortSignal && { abortSignal }),
  });
  return result.toUIMessageStreamResponse({
    onError: (error) => {
      console.error(error);
      return describeError(error);
    },
  });
}
