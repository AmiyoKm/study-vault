import {
  ITEM_PATH_PATTERN,
  LINK_BASE,
  WEB_PROTOCOLS,
} from "@/features/chat/components/message/ChatLink/ChatLink.constants.ts";
import type { IItemLink } from "@/features/chat/components/message/ChatLink/ChatLink.interfaces.ts";
import { toVideoTarget } from "@/shared/video/video.helpers.ts";

export function isWebLink(href: string): boolean {
  return WEB_PROTOCOLS.includes(URL.parse(href)?.protocol ?? "");
}

export function parseItemLink(href: string): IItemLink | null {
  const url = URL.parse(href, LINK_BASE);
  if (url?.origin !== LINK_BASE) {
    return null;
  }
  const slug = ITEM_PATH_PATTERN.exec(url.pathname)?.groups?.["slug"];
  if (!slug) {
    return null;
  }
  const { video, time } = Object.fromEntries(url.searchParams);
  return {
    params: { slug },
    search: toVideoTarget({ video, time: time && Number(time) }),
    hash: url.hash.slice(1),
  };
}
