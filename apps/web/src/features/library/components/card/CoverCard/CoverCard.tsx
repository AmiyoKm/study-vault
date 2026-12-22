import { Link } from "@tanstack/react-router";

import { TopicCover } from "@/components/topic/TopicCover/index.ts";
import { NO_TARGET } from "@/features/library/components/card/CoverCard/CoverCard.constants.ts";
import type { ICoverCardProps } from "@/features/library/components/card/CoverCard/CoverCard.interfaces.ts";

export function CoverCard({
  slug,
  target = NO_TARGET,
  topic,
  seed,
  title,
  note,
  badge,
  children,
}: ICoverCardProps) {
  return (
    <li>
      <Link
        to="/items/$slug"
        params={{ slug }}
        search={target}
        className="group/cover focus-visible:ring-ring/50 flex flex-col gap-2 rounded-lg outline-none focus-visible:ring-3"
      >
        <span className="relative block aspect-video overflow-hidden rounded-lg">
          <TopicCover topic={topic} seed={seed} />
          {badge}
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="group-hover/cover:text-primary line-clamp-2 font-semibold transition-colors">
            {title}
          </span>
          <span className="text-muted-foreground line-clamp-1 text-sm">{note}</span>
        </span>
        {children}
      </Link>
    </li>
  );
}
