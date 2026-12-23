import { formatDay } from "@/api/weeks/weeks.helpers.ts";
import { Button } from "@/components/ui/button.tsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx";
import type { ILaterMenuProps } from "@/features/plan/components/block/LaterMenu/LaterMenu.interfaces.ts";

export function LaterMenu({ days, isDisabled, onSelect }: ILaterMenuProps) {
  if (days.length === 0) {
    return null;
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isDisabled}
        render={
          <Button variant="outline" size="sm">
            Later
          </Button>
        }
      />
      <DropdownMenuContent align="start">
        {days.map((day) => (
          <DropdownMenuItem key={day} onClick={() => onSelect(day)}>
            {formatDay(day)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
