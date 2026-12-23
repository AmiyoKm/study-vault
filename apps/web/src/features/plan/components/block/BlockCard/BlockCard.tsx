import { Link } from "@tanstack/react-router";

import { BLOCK_STATUS } from "@/api/weeks/weeks.constants.ts";
import { formatDay, formatMinutes } from "@/api/weeks/weeks.helpers.ts";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
  KIND_LABELS,
  STATUS_LABELS,
} from "@/features/plan/components/block/BlockCard/BlockCard.constants.ts";
import type { IBlockCardProps } from "@/features/plan/components/block/BlockCard/BlockCard.interfaces.ts";
import { LaterMenu } from "@/features/plan/components/block/LaterMenu/index.ts";

export function BlockCard({ block, laterDays, error, isSaving, onChange }: IBlockCardProps) {
  const { day, title, kind, minutes, slug, status } = block;
  const isFinished = status === BLOCK_STATUS.DONE || status === BLOCK_STATUS.SKIPPED;
  return (
    <article className="bg-card flex min-w-0 flex-col gap-3 rounded-lg border p-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-muted-foreground text-xs tabular-nums">
          {[formatDay(day), KIND_LABELS[kind], formatMinutes(minutes)].join(" · ")}
        </p>
        <Badge variant="secondary">{STATUS_LABELS[status]}</Badge>
      </div>
      <Link
        to="/items/$slug"
        params={{ slug }}
        className="font-medium wrap-break-word underline-offset-4 hover:underline"
      >
        {title}
      </Link>
      <div className="flex flex-wrap items-center gap-2">
        {isFinished && (
          <Button
            variant="outline"
            size="sm"
            disabled={isSaving}
            onClick={() => onChange({ status: BLOCK_STATUS.PLANNED })}
          >
            Undo
          </Button>
        )}
        {!isFinished && (
          <>
            <Button
              size="sm"
              disabled={isSaving}
              onClick={() => onChange({ status: BLOCK_STATUS.DONE })}
            >
              Done
            </Button>
            <LaterMenu
              days={laterDays.filter((laterDay) => laterDay !== day)}
              isDisabled={isSaving}
              onSelect={(laterDay) => onChange({ status: BLOCK_STATUS.LATER, day: laterDay })}
            />
            <Button
              variant="ghost"
              size="sm"
              disabled={isSaving}
              onClick={() => onChange({ status: BLOCK_STATUS.SKIPPED })}
            >
              Skip
            </Button>
          </>
        )}
      </div>
      {error && (
        <output role="alert" className="text-destructive text-xs">
          {error}
        </output>
      )}
    </article>
  );
}
