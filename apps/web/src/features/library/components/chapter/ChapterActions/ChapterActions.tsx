import {
  BookmarkCheckIcon,
  BookmarkIcon,
  CircleCheckBigIcon,
  CircleIcon,
  ListIcon,
  MessageCircleIcon,
  StickyNoteIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button.tsx";
import type { IChapterActionsProps } from "@/features/library/components/chapter/ChapterActions/ChapterActions.interfaces.ts";
import { ChapterMenu } from "@/features/library/components/chapter/ChapterMenu/index.ts";
import { EChapterPanel } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.enums.ts";

export function ChapterActions({
  isSaved,
  isCompleted,
  hasHeadings,
  isOutlineOpen,
  outlineId,
  activePanel,
  onSaveToggle,
  onCompleteToggle,
  onOutlineToggle,
  onPanelToggle,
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
      <Button
        variant="ghost"
        size="icon"
        aria-label="Notes"
        aria-expanded={activePanel === EChapterPanel.NOTES}
        className="aria-expanded:bg-secondary aria-expanded:text-secondary-foreground"
        onClick={() => onPanelToggle(EChapterPanel.NOTES)}
      >
        <StickyNoteIcon />
      </Button>
      <Button
        variant="ghost"
        aria-label="Ask AI"
        aria-expanded={activePanel === EChapterPanel.CHAT}
        className="aria-expanded:bg-secondary aria-expanded:text-secondary-foreground"
        onClick={() => onPanelToggle(EChapterPanel.CHAT)}
      >
        <MessageCircleIcon data-icon="inline-start" />
        <span className="hidden sm:inline">Ask AI</span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Mark complete"
        aria-pressed={isCompleted}
        className="aria-pressed:bg-secondary aria-pressed:text-secondary-foreground hidden sm:inline-flex"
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
        className="aria-pressed:bg-secondary aria-pressed:text-secondary-foreground hidden sm:inline-flex"
        onClick={onSaveToggle}
      >
        {isSaved && <BookmarkCheckIcon />}
        {!isSaved && <BookmarkIcon />}
      </Button>
      <ChapterMenu
        isSaved={isSaved}
        isCompleted={isCompleted}
        onSaveToggle={onSaveToggle}
        onCompleteToggle={onCompleteToggle}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </>
  );
}
