import { cn } from "cn";
import { CheckIcon } from "lucide-react";

import type { IAutocompleteOptionProps } from "@/components/form/AutocompleteOption/AutocompleteOption.interfaces.ts";
import { Button } from "@/components/ui/button.tsx";

export function AutocompleteOption({
  option,
  icon,
  isMultiple,
  isSelected,
  isDisabled,
  onSelect,
}: IAutocompleteOptionProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      aria-pressed={isSelected}
      disabled={isDisabled}
      onClick={() => onSelect(option)}
      className={cn(
        "h-8 w-full justify-start gap-2 px-2 font-normal",
        isSelected && "bg-accent/60 font-medium",
      )}
    >
      <span
        className={cn(
          "flex size-4 shrink-0 items-center justify-center",
          isMultiple && "border-input rounded-sm border",
          isMultiple && isSelected && "border-primary bg-primary text-primary-foreground",
        )}
      >
        {isSelected && <CheckIcon className={cn("size-4", isMultiple && "size-3")} />}
      </span>
      {icon}
      <span className="truncate">{option}</span>
    </Button>
  );
}
