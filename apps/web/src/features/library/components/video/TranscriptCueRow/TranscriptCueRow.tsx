import { cn } from "cn";
import { BookmarkIcon, MessageCircleIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import type { ITranscriptCueRowProps } from "@/features/library/components/video/TranscriptCueRow/TranscriptCueRow.interfaces.ts";
import { formatClock } from "@/shared/video/video.helpers.ts";

export function TranscriptCueRow({
  cue,
  isActive,
  isBookmarking,
  activeRef,
  onSeek,
  onBookmarkCue,
  onAskAiCue,
}: ITranscriptCueRowProps) {
  return (
    <div
      ref={activeRef}
      data-active={isActive}
      className={cn(
        "group flex items-start gap-2 rounded-lg border border-transparent p-2 text-xs transition-colors",
        isActive && "bg-secondary/60 border-primary/40",
        !isActive && "hover:bg-muted/60",
      )}
    >
      <Button
        variant="ghost"
        onClick={() => onSeek(cue.startSeconds)}
        className="h-auto min-w-0 flex-1 items-start justify-start gap-2 p-0 text-left font-normal whitespace-normal hover:bg-transparent"
      >
        <Badge variant="secondary" className="mt-0.5 shrink-0 font-mono text-xs tabular-nums">
          {formatClock(Math.floor(cue.startSeconds))}
        </Badge>
        <span className="text-foreground leading-relaxed wrap-break-word">{cue.text}</span>
      </Button>
      <div className="flex shrink-0 items-center gap-0.5">
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Bookmark cue"
          disabled={isBookmarking}
          onClick={() => onBookmarkCue(cue)}
        >
          <BookmarkIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Ask AI about cue"
          onClick={() => onAskAiCue(cue)}
        >
          <MessageCircleIcon />
        </Button>
      </div>
    </div>
  );
}
