import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable.tsx";
import {
  CHAPTER_PANEL_ID,
  CHAT_PANEL_ID,
  CHAT_PANEL_SIZE,
} from "@/features/chat/components/panel/ChatLayout/ChatLayout.constants.ts";
import type { IChatLayoutProps } from "@/features/chat/components/panel/ChatLayout/ChatLayout.interfaces.ts";
import { ChatSheet } from "@/features/chat/components/panel/ChatSheet/index.ts";
import { useIsDesktop } from "@/shared/viewport/viewport.helpers.ts";

export function ChatLayout({ chat, isOpen, onClose, children }: IChatLayoutProps) {
  const isDesktop = useIsDesktop();
  return (
    <>
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel id={CHAPTER_PANEL_ID}>{children}</ResizablePanel>
        {isOpen && isDesktop && (
          <>
            <ResizableHandle />
            <ResizablePanel
              id={CHAT_PANEL_ID}
              groupResizeBehavior="preserve-pixel-size"
              {...CHAT_PANEL_SIZE}
            >
              <section aria-label="Ask AI" className="size-full">
                {chat}
              </section>
            </ResizablePanel>
          </>
        )}
      </ResizablePanelGroup>
      {isOpen && !isDesktop && <ChatSheet onClose={onClose}>{chat}</ChatSheet>}
    </>
  );
}
