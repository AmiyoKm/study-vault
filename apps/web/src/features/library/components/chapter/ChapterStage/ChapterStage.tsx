import { Progress } from "@/components/ui/progress.tsx";
import { ChapterOutline } from "@/features/library/components/chapter/ChapterOutline/index.ts";
import type { IChapterStageProps } from "@/features/library/components/chapter/ChapterStage/ChapterStage.interfaces.ts";

export function ChapterStage({
  outlineId,
  readPercent,
  showProgressBar,
  headings,
  activeAnchor,
  isOutlineOpen,
  onSelectHeading,
  onCloseOutline,
  children,
}: IChapterStageProps) {
  return (
    <>
      {showProgressBar && (
        <Progress
          aria-label="Reading progress"
          value={readPercent}
          className="h-1 shrink-0 rounded-none"
        />
      )}
      <div className="flex min-h-0 flex-1">
        <ChapterOutline
          id={outlineId}
          headings={headings}
          activeAnchor={activeAnchor}
          isOpen={isOutlineOpen}
          onSelect={onSelectHeading}
          onClose={onCloseOutline}
        />
        <div className="min-h-0 min-w-0 flex-1">{children}</div>
      </div>
    </>
  );
}
