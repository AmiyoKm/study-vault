import type { UIMessage } from "ai";

export interface IChatThreadProps {
  slug: string;
  initialMessages: UIMessage[];
  chapter: Document | null;
}
