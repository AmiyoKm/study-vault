import { BookmarkPlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button.tsx";
import type { IAnnotationsHeaderProps } from "@/features/library/components/annotation/AnnotationsHeader/AnnotationsHeader.interfaces.ts";
import { FILTER_OPTIONS } from "@/features/library/components/annotation/AnnotationsPanel/AnnotationsPanel.constants.ts";

export function AnnotationsHeader({
  filter,
  canBookmarkVideo,
  isCreating,
  onFilterChange,
  onBookmarkVideo,
}: IAnnotationsHeaderProps) {
  return (
    <div className="flex shrink-0 flex-col gap-2 border-b p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">Notes</span>
        {canBookmarkVideo && (
          <Button variant="outline" size="xs" disabled={isCreating} onClick={onBookmarkVideo}>
            <BookmarkPlusIcon data-icon="inline-start" />
            Bookmark video
          </Button>
        )}
      </div>
      <div className="flex gap-1">
        {FILTER_OPTIONS.map((option) => (
          <Button
            key={option.value}
            variant="ghost"
            size="xs"
            aria-pressed={filter === option.value}
            className="aria-pressed:bg-secondary aria-pressed:text-secondary-foreground"
            onClick={() => onFilterChange(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
