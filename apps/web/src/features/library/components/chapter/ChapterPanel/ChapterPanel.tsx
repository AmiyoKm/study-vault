import { SelectionPopover } from "@/features/library/components/annotation/SelectionPopover/index.ts";
import { ChapterFrame } from "@/features/library/components/chapter/ChapterFrame/index.ts";
import type { IChapterPanelProps } from "@/features/library/components/chapter/ChapterPanel/ChapterPanel.interfaces.ts";

export function ChapterPanel({
  selection,
  isSaving,
  onHighlight,
  onNote,
  onAskAi,
  frameKey,
  frameRef,
  slug,
  title,
  onLoad,
}: IChapterPanelProps) {
  return (
    <div className="relative size-full">
      {selection && (
        <SelectionPopover
          selection={selection}
          isSaving={isSaving}
          onHighlight={onHighlight}
          onNote={onNote}
          onAskAi={onAskAi}
        />
      )}
      <ChapterFrame key={frameKey} frameRef={frameRef} slug={slug} title={title} onLoad={onLoad} />
    </div>
  );
}
