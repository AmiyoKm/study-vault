import { useRouter } from "@tanstack/react-router";
import { XIcon } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button.tsx";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet.tsx";
import type { IChapterOutlineProps } from "@/features/library/components/chapter/ChapterOutline/ChapterOutline.interfaces.ts";
import { OutlineLinks } from "@/features/library/components/chapter/OutlineLinks/index.ts";
import { WIDE_DESKTOP_QUERY } from "@/shared/viewport/viewport.constants.ts";
import { useMediaQuery } from "@/shared/viewport/viewport.helpers.ts";

export function ChapterOutline({
  id,
  headings,
  activeAnchor,
  isOpen,
  onSelect,
  onClose,
}: IChapterOutlineProps) {
  const router = useRouter();
  const isInlineRail = useMediaQuery(WIDE_DESKTOP_QUERY);
  const showSheet = isOpen && headings.length > 0 && !isInlineRail;

  useEffect(() => {
    if (!showSheet) {
      return undefined;
    }
    return router.subscribe("onResolved", onClose);
  }, [showSheet, router, onClose]);

  if (!isOpen || headings.length === 0) {
    return null;
  }

  if (isInlineRail) {
    return (
      <aside
        id={id}
        aria-label="Contents"
        className="bg-background flex shrink-0 flex-col border-r xl:w-56"
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b px-3">
          <span className="text-sm font-medium">Contents</span>
          <Button variant="ghost" size="icon" aria-label="Close contents" onClick={onClose}>
            <XIcon />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <OutlineLinks headings={headings} activeAnchor={activeAnchor} onSelect={onSelect} />
        </div>
      </aside>
    );
  }

  function handleMobileSelect(headingId: string): void {
    onSelect(headingId);
    onClose();
  }

  return (
    <Sheet open={true} onOpenChange={onClose}>
      <SheetContent id={id} side="left" className="gap-0">
        <SheetHeader className="border-b">
          <SheetTitle>Contents</SheetTitle>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <OutlineLinks
            headings={headings}
            activeAnchor={activeAnchor}
            onSelect={handleMobileSelect}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
