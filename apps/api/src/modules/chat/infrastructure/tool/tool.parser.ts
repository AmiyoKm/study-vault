import { Value } from "@sinclair/typebox/value";
import type { ModelMessage, ToolResultPart } from "ai";

import { ETools } from "#api/modules/chat/domain/tool/tool.enums";
import { searchOutput } from "#api/modules/chat/infrastructure/tool/tool.schema";

function readUserTexts(message: ModelMessage): string[] {
  if (message.role !== "user") {
    return [];
  }
  if (typeof message.content === "string") {
    return [message.content];
  }
  return message.content.filter((part) => part.type === "text").map(({ text }) => text);
}

function readResultUrls({ toolName, output }: ToolResultPart): string[] {
  if (
    toolName === ETools.WEB_SEARCH &&
    output.type === "json" &&
    Value.Check(searchOutput, output.value)
  ) {
    return output.value.map(({ url }) => url);
  }
  if (toolName === ETools.WEB_FETCH && output.type === "text") {
    return output.value.split("\n").slice(0, 1);
  }
  return [];
}

function readToolUrls(message: ModelMessage): string[] {
  if (message.role !== "tool") {
    return [];
  }
  return message.content.filter((part) => part.type === "tool-result").flatMap(readResultUrls);
}

export function readKnownTexts(messages: ModelMessage[]): string[] {
  return [...messages.flatMap(readUserTexts), ...messages.flatMap(readToolUrls)];
}
