import { DAILY_LIMIT_PATTERN } from "#api/modules/chat/domain/chat.constants";
import { EChatErrors } from "#api/modules/chat/domain/chat.enums";
import { ChatError } from "#api/modules/chat/domain/chat.errors";

export function describeError(error: unknown): string {
  if (error instanceof ChatError) {
    return error.message;
  }
  if (error instanceof Error && DAILY_LIMIT_PATTERN.test(error.message)) {
    return EChatErrors.DAILY_LIMIT;
  }
  return EChatErrors.FAILED;
}
