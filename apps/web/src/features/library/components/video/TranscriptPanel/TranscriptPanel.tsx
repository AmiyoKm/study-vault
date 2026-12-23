import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { TranscriptControls } from "@/features/library/components/video/TranscriptControls/index.ts";
import { TranscriptCueList } from "@/features/library/components/video/TranscriptCueList/index.ts";
import type { ITranscriptPanelProps } from "@/features/library/components/video/TranscriptPanel/TranscriptPanel.interfaces.ts";

export function TranscriptPanel(props: ITranscriptPanelProps) {
  const { activeCueIndex, filterText, isAutoScroll } = props;
  const activeCueRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isAutoScroll && activeCueIndex >= 0) {
      activeCueRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeCueIndex, isAutoScroll]);

  return (
    <div className="bg-background flex size-full min-h-0 flex-col border-l">
      <TranscriptControls
        videos={props.videos}
        activeFileName={props.activeFileName}
        playbackRate={props.playbackRate}
        loopRange={props.loopRange}
        isBookmarking={props.isBookmarking}
        onSelectVideo={props.onSelectVideo}
        onRateChange={props.onRateChange}
        onToggleLoop={props.onToggleLoop}
        onClearLoop={props.onClearLoop}
        onBookmark={props.onBookmark}
      />
      <div className="flex items-center gap-2 border-b px-3 py-2">
        <Input
          aria-label="Filter transcript"
          placeholder="Filter transcript"
          value={filterText}
          onChange={(event) => props.onFilterChange(event.target.value)}
          className="h-8 text-xs"
        />
        {!isAutoScroll && (
          <Button
            variant="secondary"
            size="xs"
            className="shrink-0"
            onClick={props.onResumeAutoScroll}
          >
            Follow video
          </Button>
        )}
      </div>
      <TranscriptCueList {...props} activeCueRef={activeCueRef} />
    </div>
  );
}
