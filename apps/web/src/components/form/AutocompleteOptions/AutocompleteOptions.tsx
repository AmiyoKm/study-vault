import { cn } from "cn";
import { CheckIcon } from "lucide-react";

import type { IAutocompleteOptionsProps } from "@/components/form/AutocompleteOptions/AutocompleteOptions.interfaces.ts";
import { Button } from "@/components/ui/button.tsx";

export function AutocompleteOptions({
  options,
  selected,
  multiple,
  atLimit,
  renderIcon,
  onSelect,
}: IAutocompleteOptionsProps) {
  if (options.length === 0) {
    return (
      <p className="text-muted-foreground px-2 py-4 text-center text-xs">No matching values</p>
    );
  }

  return (
    <div className="flex flex-col gap-0.5">
      {options.map((option) => {
        const isSelected = selected.includes(option);
        const disabled = multiple && atLimit && !isSelected;
        return (
          <Button
            key={option}
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled}
            onClick={() => onSelect(option)}
            className={cn(
              "h-8 w-full justify-start gap-2 px-2 font-normal",
              isSelected && "bg-accent/60 font-medium",
            )}
          >
            {multiple && (
              <span
                className={cn(
                  "border-input flex size-4 shrink-0 items-center justify-center rounded-sm border",
                  isSelected && "border-primary bg-primary text-primary-foreground",
                )}
              >
                {isSelected && <CheckIcon className="size-3" />}
              </span>
            )}
            {!multiple && (
              <CheckIcon className={cn("size-4 shrink-0 opacity-0", isSelected && "opacity-100")} />
            )}
            {renderIcon?.(option)}
            <span className="truncate">{option}</span>
          </Button>
        );
      })}
    </div>
  );
}
