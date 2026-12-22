import { useEffect } from "react";

import { Button } from "@/components/ui/button.tsx";
import type { IPageControlsProps } from "@/features/library/components/list/PageControls/PageControls.interfaces.ts";

export function PageControls({
  page,
  pageSize,
  total,
  isPlaceholderData,
  onPageChange,
}: IPageControlsProps) {
  const pageCount = Math.ceil(total / pageSize);

  useEffect(() => {
    if (!isPlaceholderData && total > 0 && page > pageCount) {
      onPageChange(pageCount, true);
    }
  }, [isPlaceholderData, total, page, pageCount, onPageChange]);

  if (pageCount <= 1) {
    return null;
  }
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-4">
      <Button variant="outline" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Previous
      </Button>
      <span className="text-muted-foreground text-sm tabular-nums">
        Page {page} of {pageCount}
      </span>
      <Button variant="outline" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
        Next
      </Button>
    </nav>
  );
}
