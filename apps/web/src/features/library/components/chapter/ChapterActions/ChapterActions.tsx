import { MessageCircleIcon } from "lucide-react";

import { Button } from "@/components/ui/button.tsx";
import type { IChapterActionsProps } from "@/features/library/components/chapter/ChapterActions/ChapterActions.interfaces.ts";
import { ChapterMenu } from "@/features/library/components/chapter/ChapterMenu/index.ts";

export function ChapterActions({
  isChatOpen,
  onChatToggle,
  onEdit,
  onDelete,
}: IChapterActionsProps) {
  return (
    <>
      <Button variant="ghost" aria-expanded={isChatOpen} onClick={onChatToggle}>
        <MessageCircleIcon data-icon="inline-start" />
        Ask AI
      </Button>
      <ChapterMenu onEdit={onEdit} onDelete={onDelete} />
    </>
  );
}
