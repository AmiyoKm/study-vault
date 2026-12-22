import {
  AGENT_DESTROYED_MESSAGE,
  DAILY_LIMIT_PATTERN,
} from "#api/modules/chat/domain/chat/chat.constants";
import { EChatErrors } from "#api/modules/chat/domain/chat/chat.enums";
import { ChatError } from "#api/modules/chat/domain/chat/chat.errors";

export function describeError(error: unknown): string {
  if (error instanceof ChatError) {
    return error.message;
  }
  if (error instanceof Error && DAILY_LIMIT_PATTERN.test(error.message)) {
    return EChatErrors.DAILY_LIMIT;
  }
  return EChatErrors.FAILED;
}

export async function waitForDestroy(destroy: Promise<void>): Promise<void> {
  try {
    await destroy;
  } catch (error) {
    if (!(error instanceof Error && error.message === AGENT_DESTROYED_MESSAGE)) {
      throw error;
    }
  }
}
