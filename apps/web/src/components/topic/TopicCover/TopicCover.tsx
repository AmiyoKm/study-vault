import type { ITopicCoverProps } from "@/components/topic/TopicCover/TopicCover.interfaces.ts";
import { COVER_VIEW_BOX } from "@/shared/cover/cover.constants.ts";
import { drawCover } from "@/shared/cover/cover.helpers.ts";
import { toTopicStyle } from "@/shared/topic/topic.helpers.ts";

export function TopicCover({ topic, seed }: ITopicCoverProps) {
  const { tone, motif } = toTopicStyle(topic);
  return (
    <svg
      aria-hidden="true"
      data-tone={tone}
      viewBox={COVER_VIEW_BOX}
      preserveAspectRatio="xMidYMid slice"
      fill="currentColor"
      className="bg-tone-field text-tone-ink block size-full"
    >
      {drawCover(motif, seed).map(({ x, y, width, height, radius, opacity }) => (
        <rect
          key={`${x} ${y} ${width}`}
          x={x}
          y={y}
          width={width}
          height={height}
          rx={radius}
          opacity={opacity}
        />
      ))}
    </svg>
  );
}
