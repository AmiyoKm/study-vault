import { ChevronsUpDownIcon, XIcon } from "lucide-react";

import type { IAutocompleteTagsProps } from "@/components/form/AutocompleteTags/AutocompleteTags.interfaces.ts";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { PopoverTrigger } from "@/components/ui/popover.tsx";

export function AutocompleteTags({
  id,
  labelId,
  values,
  placeholder,
  renderIcon,
  onRemove,
}: IAutocompleteTagsProps) {
  const valuesId = `${id}-values`;

  return (
    <div className="border-input dark:bg-input/30 focus-within:border-ring focus-within:ring-ring/50 flex min-h-9 w-full flex-wrap items-center gap-1 rounded-lg border bg-transparent px-2.5 py-1 transition-colors focus-within:ring-3">
      <span id={valuesId} className="contents">
        {values.map((value) => (
          <Badge key={value} variant="secondary" className="gap-1 pr-0.5">
            {renderIcon?.(value)}
            <span>{value}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Remove ${value}`}
              className="size-4 p-0"
              onClick={() => onRemove(value)}
            >
              <XIcon className="size-3" />
            </Button>
          </Badge>
        ))}
      </span>
      <PopoverTrigger
        id={id}
        aria-labelledby={labelId}
        aria-describedby={valuesId}
        className="text-muted-foreground flex min-w-20 flex-1 items-center justify-between gap-2 py-0.5 text-left text-sm outline-none"
      >
        <span className="truncate">{values.length === 0 && placeholder}</span>
        <ChevronsUpDownIcon className="size-4 shrink-0 opacity-50" />
      </PopoverTrigger>
    </div>
  );
}
