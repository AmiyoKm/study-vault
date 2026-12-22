import { cn } from "cn";

import { Button } from "@/components/ui/button.tsx";
import { HEADING_LEVEL_SUB } from "@/features/library/components/chapter/ChapterOutline/ChapterOutline.constants.ts";
import type { IOutlineLinksProps } from "@/features/library/components/chapter/OutlineLinks/OutlineLinks.interfaces.ts";

export function OutlineLinks({ headings, activeAnchor, onSelect }: IOutlineLinksProps) {
  return (
    <nav aria-label="Chapter contents" className="flex flex-col gap-0.5 p-2">
      {headings.map(({ id, text, level }) => {
        const isActive = activeAnchor === id;
        return (
          <Button
            key={id}
            variant="ghost"
            size="sm"
            {...(isActive && { "aria-current": "location" })}
            className={cn(
              "h-auto min-h-8 w-full justify-start py-1.5 text-left font-normal whitespace-normal",
              level === HEADING_LEVEL_SUB && "text-muted-foreground pl-6",
              isActive && "bg-accent text-accent-foreground font-medium",
            )}
            onClick={() => onSelect(id)}
          >
            {text}
          </Button>
        );
      })}
    </nav>
  );
}
