import { BookmarkIcon, RepeatIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import { RATE_OPTIONS } from "@/features/library/components/video/TranscriptControls/TranscriptControls.constants.ts";
import type {
  ILoopRange,
  ITranscriptControlsProps,
} from "@/features/library/components/video/TranscriptControls/TranscriptControls.interfaces.ts";
import { formatClock } from "@/shared/video/video.helpers.ts";

function formatLoopLabel(range: ILoopRange): string {
  if (range.start === null) {
    return "A-B";
  }
  if (range.end === null) {
    return `A ${formatClock(range.start)}`;
  }
  return `${formatClock(range.start)}-${formatClock(range.end)}`;
}

function loopButtonVariant(hasLoop: boolean): "secondary" | "outline" {
  if (hasLoop) {
    return "secondary";
  }
  return "outline";
}

export function TranscriptControls(props: ITranscriptControlsProps) {
  const { videos, activeFileName, playbackRate, loopRange, isBookmarking } = props;
  const videoOptions = videos.map((video) => ({ value: video.fileName, label: video.title }));
  const hasLoop = loopRange.start !== null;
  return (
    <div className="flex flex-col gap-2 border-b p-3">
      {videos.length > 1 && (
        <Select<string>
          items={videoOptions}
          value={activeFileName}
          onValueChange={(next) => next && props.onSelectVideo(next)}
        >
          <SelectTrigger aria-label="Select video" size="sm" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {videoOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        <Select<string>
          items={RATE_OPTIONS}
          value={String(playbackRate)}
          onValueChange={(next) => {
            if (next) {
              props.onRateChange(Number(next));
            }
          }}
        >
          <SelectTrigger aria-label="Playback speed" size="sm" className="w-20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {RATE_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant={loopButtonVariant(hasLoop)}
          size="sm"
          aria-label="A-B loop"
          onClick={props.onToggleLoop}
        >
          <RepeatIcon data-icon="inline-start" />
          <span className="tabular-nums">{formatLoopLabel(loopRange)}</span>
        </Button>
        {hasLoop && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Clear loop"
            onClick={props.onClearLoop}
          >
            <XIcon />
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          className="ml-auto"
          disabled={isBookmarking}
          onClick={props.onBookmark}
        >
          <BookmarkIcon data-icon="inline-start" />
          Bookmark
        </Button>
      </div>
    </div>
  );
}
