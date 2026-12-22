import type { ISendKeyEvent } from "@/features/chat/components/composer/ChatComposer/ChatComposer.interfaces.ts";

export function isSendKey({ key, shiftKey, isComposing }: ISendKeyEvent): boolean {
  return key === "Enter" && !shiftKey && !isComposing;
}
