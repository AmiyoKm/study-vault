import { HighlighterIcon, MessageCircleIcon, StickyNoteIcon } from "lucide-react";

import { Button } from "@/components/ui/button.tsx";
import type { ISelectionPopoverProps } from "@/features/library/components/annotation/SelectionPopover/SelectionPopover.interfaces.ts";

function preserveSelection(event: React.MouseEvent<HTMLButtonElement>): void {
  event.preventDefault();
}

export function SelectionPopover({
  selection,
  isSaving,
  onHighlight,
  onNote,
  onAskAi,
}: ISelectionPopoverProps) {
  return (
    <div
      role="toolbar"
      aria-label="Selection actions"
      style={{ top: selection.top, left: selection.left }}
      className="bg-popover text-popover-foreground absolute z-20 flex items-center gap-1 rounded-lg border p-1 shadow-md"
    >
      <Button
        variant="ghost"
        size="sm"
        disabled={isSaving}
        onMouseDown={preserveSelection}
        onClick={onHighlight}
      >
        <HighlighterIcon data-icon="inline-start" />
        Highlight
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={isSaving}
        onMouseDown={preserveSelection}
        onClick={onNote}
      >
        <StickyNoteIcon data-icon="inline-start" />
        Note
      </Button>
      <Button variant="ghost" size="sm" onMouseDown={preserveSelection} onClick={onAskAi}>
        <MessageCircleIcon data-icon="inline-start" />
        Ask AI
      </Button>
    </div>
  );
}
