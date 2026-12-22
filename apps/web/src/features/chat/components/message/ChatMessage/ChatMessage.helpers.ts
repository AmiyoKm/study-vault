import { getToolName, isTextUIPart, isToolUIPart, type UIMessage } from "ai";

import { CHAT_TOOLS } from "@/api/chat/chat.constants.ts";
import { EActivityStates } from "@/features/chat/components/message/ChatActivity/ChatActivity.enums.ts";
import type { IChatActivityProps } from "@/features/chat/components/message/ChatActivity/ChatActivity.interfaces.ts";
import {
  FAILED_STATUS_MIN,
  LAST_SLASH_PATTERN,
} from "@/features/chat/components/message/ChatMessage/ChatMessage.constants.ts";
import type { IMessageBlock } from "@/features/chat/components/message/ChatMessage/ChatMessage.interfaces.ts";
import type { TMessagePart } from "@/features/chat/components/message/ChatMessage/ChatMessage.types.ts";

function toState(state: string, isActive: boolean): EActivityStates {
  if (state === "output-available") {
    return EActivityStates.DONE;
  }
  if (state !== "output-error" && isActive) {
    return EActivityStates.RUNNING;
  }
  return EActivityStates.FAILED;
}

function readDetail(input: unknown, key: string): string {
  const [, value] = Object.entries(input ?? {}).find(([name]) => name === key) ?? [];
  if (typeof value !== "string") {
    return "";
  }
  return value;
}

function toActivity(part: TMessagePart, isActive: boolean): IChatActivityProps | null {
  if (!isToolUIPart(part)) {
    return null;
  }
  const name = getToolName(part);
  const { label, detailKey } = Object.entries(CHAT_TOOLS).find(([tool]) => tool === name)?.[1] ?? {
    label: name,
    detailKey: "",
  };
  return {
    label,
    detail: readDetail(part.input, detailKey),
    state: toState(part.state, isActive),
  };
}

function toPartText(part: TMessagePart): string {
  if (!isTextUIPart(part)) {
    return "";
  }
  return part.text;
}

function isFailedPage(output: unknown): boolean {
  return Object.entries(output ?? {}).some(
    ([name, value]) => name === "status" && Number(value) >= FAILED_STATUS_MIN,
  );
}

function readWebUrls(part: TMessagePart): string[] {
  if (!isToolUIPart(part) || part.state !== "output-available") {
    return [];
  }
  return [part.output]
    .flat()
    .filter((page) => !isFailedPage(page))
    .flatMap((page) => [readDetail(page, "url"), readDetail(page, "finalUrl")]);
}

export function toSourceKey(href: string): string {
  const url = URL.parse(href);
  if (!url) {
    return href;
  }
  return `${url.host}${url.pathname.replace(LAST_SLASH_PATTERN, "")}${url.search}`;
}

export function readSources(messages: UIMessage[]): ReadonlySet<string> {
  return new Set(
    messages
      .flatMap(({ parts }) => parts.flatMap(readWebUrls))
      .filter(Boolean)
      .map(toSourceKey),
  );
}

export function readText({ parts }: UIMessage): string {
  return parts.map(toPartText).join("");
}

export function toBlocks({ id, parts }: UIMessage, isActive: boolean): IMessageBlock[] {
  return parts
    .map((part, index) => ({
      id: `${id}-${index}`,
      text: toPartText(part),
      activity: toActivity(part, isActive),
    }))
    .filter(({ text, activity }) => text !== "" || activity !== null);
}
