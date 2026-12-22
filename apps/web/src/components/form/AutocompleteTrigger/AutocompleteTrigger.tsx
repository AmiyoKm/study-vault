import { cn } from "cn";
import { ChevronsUpDownIcon } from "lucide-react";

import type { IAutocompleteTriggerProps } from "@/components/form/AutocompleteTrigger/AutocompleteTrigger.interfaces.ts";
import { PopoverTrigger } from "@/components/ui/popover.tsx";

export function AutocompleteTrigger({
  id,
  labelId,
  value,
  placeholder,
  icon,
}: IAutocompleteTriggerProps) {
  const valueId = `${id}-value`;

  return (
    <PopoverTrigger
      id={id}
      aria-labelledby={`${labelId} ${valueId}`}
      className={cn(
        "border-input dark:bg-input/30 hover:bg-accent/40 focus-visible:border-ring focus-visible:ring-ring/50 flex h-9 w-full items-center justify-between gap-2 rounded-lg border bg-transparent px-2.5 text-sm transition-colors outline-none focus-visible:ring-3",
        !value && "text-muted-foreground",
      )}
    >
      <span className="flex min-w-0 items-center gap-2 truncate">
        {icon}
        <span id={valueId} className="truncate">
          {value || placeholder}
        </span>
      </span>
      <ChevronsUpDownIcon className="size-4 shrink-0 opacity-50" />
    </PopoverTrigger>
  );
}
