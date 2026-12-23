import { useState } from "react";

import { useVideoSubtitles } from "@/api/videos/videos.queries.ts";
import { findActiveCueIndex } from "@/features/library/components/video/TranscriptControls/TranscriptControls.helpers.ts";
import { TranscriptPanel } from "@/features/library/components/video/TranscriptPanel/index.ts";
import {
  useTranscriptActions,
  useVideoSync,
} from "@/features/library/containers/video/TranscriptContainer/TranscriptContainer.helpers.ts";
import type { ITranscriptContainerProps } from "@/features/library/containers/video/TranscriptContainer/TranscriptContainer.interfaces.ts";

export function TranscriptContainer({
  slug,
  chapter,
  videos,
  playbackRate,
  onRateChange,
  onOpenNotes,
  onOpenChat,
}: ITranscriptContainerProps) {
  const [selectedFile, setSelectedFile] = useState("");
  const [filterText, setFilterText] = useState("");
  const [isAutoScroll, setIsAutoScroll] = useState(true);
  const activeFileName = selectedFile || videos[0]?.fileName || "";
  const query = useVideoSubtitles(activeFileName);
  const sync = useVideoSync(chapter, activeFileName, playbackRate);
  const actions = useTranscriptActions({
    slug,
    chapter,
    activeFileName,
    currentTime: sync.currentTime,
    onOpenNotes,
  });
  const cues = query.data?.cues ?? [];
  const activeCueIndex = findActiveCueIndex(cues, sync.currentTime);

  return (
    <TranscriptPanel
      videos={videos}
      activeFileName={activeFileName}
      cues={cues}
      activeCueIndex={activeCueIndex}
      filterText={filterText}
      isAutoScroll={isAutoScroll}
      playbackRate={playbackRate}
      loopRange={sync.loopRange}
      isLoading={query.isLoading}
      error={query.error}
      isBookmarking={actions.isBookmarking}
      onSelectVideo={(fileName) => {
        setSelectedFile(fileName);
        setIsAutoScroll(true);
      }}
      onFilterChange={setFilterText}
      onRateChange={onRateChange}
      onToggleLoop={sync.toggleLoop}
      onClearLoop={sync.clearLoop}
      onBookmark={actions.handleBookmarkNow}
      onSeek={actions.handleSeek}
      onBookmarkCue={actions.handleBookmarkCue}
      onAskAiCue={onOpenChat}
      onPauseAutoScroll={() => setIsAutoScroll(false)}
      onResumeAutoScroll={() => setIsAutoScroll(true)}
      onRetry={() => void query.refetch()}
    />
  );
}
