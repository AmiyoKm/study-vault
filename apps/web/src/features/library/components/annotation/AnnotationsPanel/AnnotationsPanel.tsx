import { LoadError } from "@/components/feedback/LoadError/index.ts";
import { Spinner } from "@/components/ui/spinner.tsx";
import { AnnotationCard } from "@/features/library/components/annotation/AnnotationCard/index.ts";
import { AnnotationsHeader } from "@/features/library/components/annotation/AnnotationsHeader/index.ts";
import type { IAnnotationsPanelProps } from "@/features/library/components/annotation/AnnotationsPanel/AnnotationsPanel.interfaces.ts";
import { PendingNoteCard } from "@/features/library/components/annotation/PendingNoteCard/index.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function AnnotationsPanel(props: IAnnotationsPanelProps) {
  const { annotations, activeId, pendingNote, isLoading, error } = props;
  const showEmpty = !(error ?? isLoading) && annotations.length === 0;
  const showList = !(error ?? isLoading) && annotations.length > 0;
  return (
    <div className="bg-background flex size-full min-h-0 flex-col border-l">
      <AnnotationsHeader
        filter={props.filter}
        canBookmarkVideo={props.canBookmarkVideo}
        isCreating={props.isCreating}
        onFilterChange={props.onFilterChange}
        onBookmarkVideo={props.onBookmarkVideo}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3">
        {pendingNote && (
          <PendingNoteCard
            key={`${pendingNote.anchor}:${pendingNote.quote}`}
            quote={pendingNote.quote}
            isCreating={props.isCreating}
            onSave={props.onSavePendingNote}
            onCancel={props.onCancelPendingNote}
          />
        )}
        {error && (
          <LoadError
            title="Could not load notes"
            message={apiErrorMessage(error)}
            isRetrying={isLoading}
            onRetry={props.onRetry}
          />
        )}
        {!error && isLoading && <Spinner className="mx-auto my-6" />}
        {showEmpty && (
          <p className="text-muted-foreground py-6 text-center text-xs">No notes yet</p>
        )}
        {showList &&
          annotations.map((annotation) => (
            <AnnotationCard
              key={annotation.id}
              annotation={annotation}
              isHighlighted={activeId === annotation.id}
              isSaving={props.isSaving}
              isDeleting={props.isDeleting}
              onJump={props.onJump}
              onSaveNote={props.onSaveNote}
              onDelete={props.onDelete}
            />
          ))}
      </div>
    </div>
  );
}
