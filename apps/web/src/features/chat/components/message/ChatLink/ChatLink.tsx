import { Link } from "@tanstack/react-router";

import {
  isWebLink,
  parseItemLink,
} from "@/features/chat/components/message/ChatLink/ChatLink.helpers.ts";
import type { IChatLinkProps } from "@/features/chat/components/message/ChatLink/ChatLink.interfaces.ts";

export function ChatLink({ href = "", children }: IChatLinkProps) {
  const item = parseItemLink(href);
  if (item) {
    return (
      <Link to="/items/$slug" className="underline underline-offset-4" {...item}>
        {children}
      </Link>
    );
  }
  if (!isWebLink(href)) {
    return children;
  }
  return (
    <a href={href} target="_blank" rel="noopener" className="underline underline-offset-4">
      {children}
    </a>
  );
}
