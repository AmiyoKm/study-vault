import type { LanguageModel, ToolSet, UIMessage } from "ai";

import type { IQuestion } from "#api/modules/chat/domain/answer/answer.interfaces";
import type { IChatLibrary } from "#api/modules/chat/domain/library/library.interfaces";

export interface IAnswerDependencies {
  library: IChatLibrary;
  model: LanguageModel;
  tools: ToolSet;
}

export interface IAnswerRequest extends IQuestion {
  messages: UIMessage[];
  abortSignal: AbortSignal | undefined;
}
