import type { UrlTransform } from "streamdown";

import { parseItemLink } from "@/features/chat/components/message/ChatLink/ChatLink.helpers.ts";
import { toSourceKey } from "@/features/chat/components/message/ChatMessage/ChatMessage.helpers.ts";

export function createLinkFilter(sources: ReadonlySet<string>): UrlTransform {
  return (url) => {
    if (parseItemLink(url) || sources.has(toSourceKey(url))) {
      return url;
    }
    return "";
  };
}
