import { LoadError } from "@/components/feedback/LoadError/index.ts";
import { Spinner } from "@/components/ui/spinner.tsx";
import type { ITranscriptCueListProps } from "@/features/library/components/video/TranscriptCueList/TranscriptCueList.interfaces.ts";
import { TranscriptCueRow } from "@/features/library/components/video/TranscriptCueRow/index.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function TranscriptCueList(props: ITranscriptCueListProps) {
  const { cues, activeCueIndex, filterText, isLoading, error, activeCueRef } = props;
  const query = filterText.trim().toLowerCase();
  const visibleCues = cues
    .map((cue, index) => ({ cue, index }))
    .filter(({ cue }) => !query || cue.text.toLowerCase().includes(query));
  const showEmpty = !(error ?? isLoading) && cues.length === 0;
  const showNoMatches = !(error ?? isLoading) && cues.length > 0 && visibleCues.length === 0;
  return (
    <div
      onWheel={props.onPauseAutoScroll}
      onTouchMove={props.onPauseAutoScroll}
      className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2"
    >
      {error && (
        <LoadError
          title="Could not load transcript"
          message={apiErrorMessage(error)}
          isRetrying={isLoading}
          onRetry={props.onRetry}
        />
      )}
      {!error && isLoading && <Spinner className="mx-auto my-6" />}
      {showEmpty && (
        <p className="text-muted-foreground py-6 text-center text-xs">
          No transcript for this video
        </p>
      )}
      {showNoMatches && (
        <p className="text-muted-foreground py-6 text-center text-xs">No matching cues</p>
      )}
      {visibleCues.map(({ cue, index }) => (
        <TranscriptCueRow
          key={`${cue.startSeconds}:${index}`}
          cue={cue}
          isActive={index === activeCueIndex}
          isBookmarking={props.isBookmarking}
          {...(index === activeCueIndex && { activeRef: activeCueRef })}
          onSeek={props.onSeek}
          onBookmarkCue={props.onBookmarkCue}
          onAskAiCue={props.onAskAiCue}
        />
      ))}
    </div>
  );
}
