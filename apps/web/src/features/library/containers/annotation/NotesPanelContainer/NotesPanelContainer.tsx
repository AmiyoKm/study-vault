import { useState } from "react";

import {
  ANNOTATION_KIND,
  ANNOTATION_PAGE_SIZE_MAX,
} from "@/api/annotations/annotations.constants.ts";
import {
  useDeleteAnnotation,
  useUpdateAnnotation,
} from "@/api/annotations/annotations.mutations.ts";
import { useAnnotations } from "@/api/annotations/annotations.queries.ts";
import type { TAnnotation, TAnnotationKind } from "@/api/annotations/annotations.types.ts";
import type { TAnnotationFilter } from "@/features/library/components/annotation/AnnotationsPanel/AnnotationsPanel.types.ts";
import { AnnotationsPanel } from "@/features/library/components/annotation/AnnotationsPanel/index.ts";
import type { INotesPanelContainerProps } from "@/features/library/containers/annotation/NotesPanelContainer/NotesPanelContainer.interfaces.ts";

function toKindFilter(filter: TAnnotationFilter): TAnnotationKind | undefined {
  if (filter === "all") {
    return undefined;
  }
  return filter;
}

export function NotesPanelContainer({
  slug,
  activeId,
  pendingNote,
  canBookmarkVideo,
  onBookmarkVideo,
  onSavePendingNote,
  onCancelPendingNote,
  onJumpToHighlight,
  onJumpToVideo,
  isCreating,
}: INotesPanelContainerProps) {
  const [filter, setFilter] = useState<TAnnotationFilter>("all");
  const query = useAnnotations({
    itemSlug: slug,
    kind: toKindFilter(filter),
    pageSize: ANNOTATION_PAGE_SIZE_MAX,
  });
  const updateMutation = useUpdateAnnotation();
  const deleteMutation = useDeleteAnnotation();

  function handleJump(annotation: TAnnotation): void {
    const { videoName } = annotation;
    if (!(annotation.kind === ANNOTATION_KIND.BOOKMARK && videoName)) {
      onJumpToHighlight(annotation.id, annotation.anchor);
      return;
    }
    onJumpToVideo(videoName, annotation.timestampSeconds ?? 0);
  }

  return (
    <AnnotationsPanel
      annotations={query.data?.annotations ?? []}
      filter={filter}
      activeId={activeId}
      pendingNote={pendingNote}
      canBookmarkVideo={canBookmarkVideo}
      isLoading={query.isLoading}
      error={query.error}
      isCreating={isCreating}
      isSaving={updateMutation.isPending}
      isDeleting={deleteMutation.isPending}
      onFilterChange={setFilter}
      onBookmarkVideo={onBookmarkVideo}
      onSavePendingNote={onSavePendingNote}
      onCancelPendingNote={onCancelPendingNote}
      onJump={handleJump}
      onSaveNote={(id, note) => updateMutation.mutate({ id, note })}
      onDelete={(id) => deleteMutation.mutate(id)}
      onRetry={() => void query.refetch()}
    />
  );
}
