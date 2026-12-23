import { PencilIcon, Trash2Icon } from "lucide-react";

import { TopicIcon } from "@/components/topic/TopicIcon/index.ts";
import { Button } from "@/components/ui/button.tsx";
import type { ICardTileProps } from "@/features/library/components/review/CardTile/CardTile.interfaces.ts";

export function CardTile({ card, onEdit, onDelete }: ICardTileProps) {
  const { topic, icon, itemTitle, prompt, answer } = card;
  return (
    <article className="bg-card flex min-w-0 flex-col gap-2 rounded-lg border p-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="text-muted-foreground flex min-w-0 items-center gap-2 text-xs">
          <TopicIcon topic={topic} icon={icon} />
          <span className="truncate">{itemTitle ?? topic}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Edit card"
            onClick={() => onEdit(card)}
          >
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Delete card"
            onClick={() => onDelete(card)}
          >
            <Trash2Icon />
          </Button>
        </div>
      </div>
      <p className="font-medium wrap-break-word whitespace-pre-wrap">{prompt}</p>
      <p className="text-muted-foreground wrap-break-word whitespace-pre-wrap">{answer}</p>
    </article>
  );
}
