import type { IChatHeadingProps } from "@/features/chat/components/message/ChatHeading/ChatHeading.interfaces.ts";

export function ChatHeading({ children }: IChatHeadingProps) {
  return <p className="font-medium">{children}</p>;
}
