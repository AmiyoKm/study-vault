import {
  BookmarkCheckIcon,
  BookmarkIcon,
  CaptionsIcon,
  CircleCheckBigIcon,
  CircleIcon,
  ListIcon,
  MessageCircleIcon,
  StickyNoteIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button.tsx";
import {
  ACTIVE_PANEL_CLASS,
  ACTIVE_TOGGLE_CLASS,
} from "@/features/library/components/chapter/ChapterActions/ChapterActions.constants.ts";
import type { IChapterActionsProps } from "@/features/library/components/chapter/ChapterActions/ChapterActions.interfaces.ts";
import { ChapterMenu } from "@/features/library/components/chapter/ChapterMenu/index.ts";
import { EChapterPanel } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.enums.ts";

export function ChapterActions(props: IChapterActionsProps) {
  const { isSaved, isCompleted, hasHeadings, hasVideos, isOutlineOpen, outlineId, activePanel } =
    props;
  return (
    <>
      {hasHeadings && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Contents"
          aria-expanded={isOutlineOpen}
          {...(isOutlineOpen && { "aria-controls": outlineId })}
          onClick={props.onOutlineToggle}
        >
          <ListIcon />
        </Button>
      )}
      {hasVideos && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Transcript"
          aria-expanded={activePanel === EChapterPanel.TRANSCRIPT}
          className={ACTIVE_PANEL_CLASS}
          onClick={() => props.onPanelToggle(EChapterPanel.TRANSCRIPT)}
        >
          <CaptionsIcon />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        aria-label="Notes"
        aria-expanded={activePanel === EChapterPanel.NOTES}
        className={ACTIVE_PANEL_CLASS}
        onClick={() => props.onPanelToggle(EChapterPanel.NOTES)}
      >
        <StickyNoteIcon />
      </Button>
      <Button
        variant="ghost"
        aria-label="Ask AI"
        aria-expanded={activePanel === EChapterPanel.CHAT}
        className={ACTIVE_PANEL_CLASS}
        onClick={() => props.onPanelToggle(EChapterPanel.CHAT)}
      >
        <MessageCircleIcon data-icon="inline-start" />
        <span className="hidden sm:inline">Ask AI</span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Mark complete"
        aria-pressed={isCompleted}
        className={ACTIVE_TOGGLE_CLASS}
        onClick={props.onCompleteToggle}
      >
        {isCompleted && <CircleCheckBigIcon />}
        {!isCompleted && <CircleIcon />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Save"
        aria-pressed={isSaved}
        className={ACTIVE_TOGGLE_CLASS}
        onClick={props.onSaveToggle}
      >
        {isSaved && <BookmarkCheckIcon />}
        {!isSaved && <BookmarkIcon />}
      </Button>
      <ChapterMenu {...props} />
    </>
  );
}
