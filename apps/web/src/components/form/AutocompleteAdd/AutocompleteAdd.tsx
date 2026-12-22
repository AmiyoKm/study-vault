import { PlusIcon } from "lucide-react";
import type { KeyboardEvent } from "react";

import type { IAutocompleteAddProps } from "@/components/form/AutocompleteAdd/AutocompleteAdd.interfaces.ts";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";

export function AutocompleteAdd({
  draft,
  label,
  maxLength,
  canAdd,
  isAtLimit,
  onDraftChange,
  onAdd,
}: IAutocompleteAddProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      onAdd();
    }
  }

  return (
    <div className="border-t p-2">
      <p className="text-muted-foreground mb-1.5 text-xs font-medium">Add new</p>
      <div className="flex items-center gap-1.5">
        <Input
          value={draft}
          maxLength={maxLength}
          disabled={isAtLimit}
          aria-label={label}
          placeholder={label}
          className="h-8 text-sm"
          onChange={({ target }) => onDraftChange(target.value)}
          onKeyDown={handleKeyDown}
        />
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          aria-label="Add"
          disabled={!canAdd}
          onClick={onAdd}
        >
          <PlusIcon className="size-4" />
        </Button>
      </div>
      {isAtLimit && <p className="text-muted-foreground mt-1 text-xs">Limit reached</p>}
    </div>
  );
}
