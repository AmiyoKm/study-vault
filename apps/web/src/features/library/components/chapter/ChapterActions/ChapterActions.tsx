import {
  BookmarkCheckIcon,
  BookmarkIcon,
  CircleCheckBigIcon,
  CircleIcon,
  ListIcon,
  MessageCircleIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button.tsx";
import type { IChapterActionsProps } from "@/features/library/components/chapter/ChapterActions/ChapterActions.interfaces.ts";
import { ChapterMenu } from "@/features/library/components/chapter/ChapterMenu/index.ts";

export function ChapterActions({
  isSaved,
  isCompleted,
  hasHeadings,
  isOutlineOpen,
  outlineId,
  isChatOpen,
  onSaveToggle,
  onCompleteToggle,
  onOutlineToggle,
  onChatToggle,
  onEdit,
  onDelete,
}: IChapterActionsProps) {
  return (
    <>
      {hasHeadings && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Contents"
          aria-expanded={isOutlineOpen}
          {...(isOutlineOpen && { "aria-controls": outlineId })}
          onClick={onOutlineToggle}
        >
          <ListIcon />
        </Button>
      )}
      <Button variant="ghost" aria-label="Ask AI" aria-expanded={isChatOpen} onClick={onChatToggle}>
        <MessageCircleIcon data-icon="inline-start" />
        <span className="hidden sm:inline">Ask AI</span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Mark complete"
        aria-pressed={isCompleted}
        className="aria-pressed:bg-secondary aria-pressed:text-secondary-foreground"
        onClick={onCompleteToggle}
      >
        {isCompleted && <CircleCheckBigIcon />}
        {!isCompleted && <CircleIcon />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Save"
        aria-pressed={isSaved}
        className="aria-pressed:bg-secondary aria-pressed:text-secondary-foreground"
        onClick={onSaveToggle}
      >
        {isSaved && <BookmarkCheckIcon />}
        {!isSaved && <BookmarkIcon />}
      </Button>
      <ChapterMenu onEdit={onEdit} onDelete={onDelete} />
    </>
  );
}
