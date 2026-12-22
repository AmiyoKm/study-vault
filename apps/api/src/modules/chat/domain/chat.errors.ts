import type { EChatErrors } from "#api/modules/chat/domain/chat.enums";

export class ChatError extends Error {
  constructor(reason: EChatErrors, options?: ErrorOptions) {
    super(reason, options);
    this.name = "ChatError";
  }
}
