import type { LanguageModel, ToolSet, UIMessage } from "ai";

import type { IChatLibrary, IQuestion } from "#api/modules/chat/domain/chat.interfaces";

export interface IAnswerDependencies {
  library: IChatLibrary;
  model: LanguageModel;
  tools: ToolSet;
}

export interface IAnswerRequest extends IQuestion {
  messages: UIMessage[];
  abortSignal: AbortSignal | undefined;
}
