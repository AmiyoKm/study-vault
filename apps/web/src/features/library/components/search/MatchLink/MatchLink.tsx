import { Link } from "@tanstack/react-router";

import {
  toMatchTarget,
  toMatchTitle,
} from "@/features/library/components/search/MatchLink/MatchLink.helpers.ts";
import type { IMatchLinkProps } from "@/features/library/components/search/MatchLink/MatchLink.interfaces.ts";
import { formatClock } from "@/shared/video/video.helpers.ts";

export function MatchLink({ slug, match }: IMatchLinkProps) {
  const { snippet, video } = match;
  return (
    <Link
      to="/items/$slug"
      params={{ slug }}
      {...toMatchTarget(match)}
      className="hover:bg-muted focus-visible:ring-ring/50 flex flex-col gap-0.5 rounded-lg px-3 py-2 text-sm transition-colors outline-none focus-visible:ring-3"
    >
      <span className="flex items-baseline justify-between gap-4">
        <span className="truncate font-medium">{toMatchTitle(match)}</span>
        {video && (
          <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
            {formatClock(video.startSeconds)}
          </span>
        )}
      </span>
      <span className="text-muted-foreground line-clamp-2">{snippet}</span>
    </Link>
  );
}
