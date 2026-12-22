import { TextSelectIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button.tsx";
import { useSelectedText } from "@/features/chat/components/composer/SelectionChip/SelectionChip.helpers.ts";
import type { ISelectionChipProps } from "@/features/chat/components/composer/SelectionChip/SelectionChip.interfaces.ts";

export function SelectionChip({ chapter }: ISelectionChipProps) {
  const text = useSelectedText(chapter);
  if (!text) {
    return null;
  }
  return (
    <div className="bg-muted text-muted-foreground flex items-center gap-2 rounded-lg pl-3 text-xs">
      <TextSelectIcon className="size-3 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{text}</span>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Clear the selection"
        onClick={() => chapter.getSelection()?.removeAllRanges()}
      >
        <XIcon />
      </Button>
    </div>
  );
}
