import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { ANNOTATION_KIND, ANNOTATION_PAGE_SIZE } from "@/api/annotations/annotations.constants.ts";
import {
  useDeleteAnnotation,
  useUpdateAnnotation,
} from "@/api/annotations/annotations.mutations.ts";
import { useAnnotations } from "@/api/annotations/annotations.queries.ts";
import type { TAnnotation, TAnnotationKind } from "@/api/annotations/annotations.types.ts";
import type { TAnnotationFilter } from "@/features/library/components/annotation/AnnotationsPanel/AnnotationsPanel.types.ts";

function toKindFilter(filter: TAnnotationFilter): TAnnotationKind | undefined {
  if (filter === "all") {
    return undefined;
  }
  return filter;
}

function parseFilterValue(value: string | null): TAnnotationFilter {
  if (value === ANNOTATION_KIND.HIGHLIGHT || value === ANNOTATION_KIND.BOOKMARK) {
    return value;
  }
  return "all";
}

function toJumpTarget(annotation: TAnnotation) {
  if (annotation.kind === ANNOTATION_KIND.BOOKMARK && annotation.videoName !== null) {
    return {
      to: "/items/$slug" as const,
      params: { slug: annotation.itemSlug },
      search: { video: annotation.videoName, time: annotation.timestampSeconds ?? 0 },
    };
  }
  return {
    to: "/items/$slug" as const,
    params: { slug: annotation.itemSlug },
    ...(annotation.anchor && { hash: annotation.anchor }),
  };
}

export function useNotesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<TAnnotationFilter>("all");
  const [page, setPage] = useState(1);
  const query = useAnnotations({
    q: search.trim() || undefined,
    kind: toKindFilter(filter),
    page,
  });
  const updateMutation = useUpdateAnnotation();
  const deleteMutation = useDeleteAnnotation();
  const totalPages = Math.max(1, Math.ceil((query.data?.total ?? 0) / ANNOTATION_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  return {
    search,
    filter,
    page: currentPage,
    totalPages,
    query,
    rows: query.data?.annotations ?? [],
    isSaving: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    handleSearchChange: (value: string) => {
      setSearch(value);
      setPage(1);
    },
    handleFilterChange: (value: string | null) => {
      setFilter(parseFilterValue(value));
      setPage(1);
    },
    handleJump: (annotation: TAnnotation) => void navigate(toJumpTarget(annotation)),
    handleSaveNote: (id: number, note: string) => updateMutation.mutate({ id, note }),
    handleDelete: (id: number) => deleteMutation.mutate(id),
    prevPage: () => setPage((current) => Math.max(1, Math.min(current, totalPages) - 1)),
    nextPage: () => setPage((current) => Math.min(totalPages, current + 1)),
  };
}
