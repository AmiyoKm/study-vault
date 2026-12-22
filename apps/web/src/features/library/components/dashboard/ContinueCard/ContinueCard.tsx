import { Link } from "@tanstack/react-router";

import { Heading } from "@/components/layout/Heading/index.ts";
import { TopicCover } from "@/components/topic/TopicCover/index.ts";
import { Button } from "@/components/ui/button.tsx";
import type { IContinueCardProps } from "@/features/library/components/dashboard/ContinueCard/ContinueCard.interfaces.ts";
import { formatAge } from "@/shared/date/date.helpers.ts";
import { toTopicStyle } from "@/shared/topic/topic.helpers.ts";

export function ContinueCard({
  item: { slug, title, topic, lastOpenedAt, lastAnchor, readPercent, isCompleted },
}: IContinueCardProps) {
  return (
    <section
      data-tone={toTopicStyle(topic).tone}
      className="bg-tone-field text-tone-ink grid grid-cols-1 overflow-hidden rounded-xl sm:grid-cols-2"
    >
      <div className="flex flex-col items-start gap-2 p-5 sm:p-8">
        <p className="font-semibold">{topic}</p>
        <Heading variant="display">{title}</Heading>
        <p className="text-sm tabular-nums">
          Opened {formatAge(lastOpenedAt ?? 0)}
          {isCompleted && " · Completed"}
          {!isCompleted && readPercent > 0 && ` · ${readPercent}% read`}
        </p>
        <div className="mt-auto pt-4">
          <Button
            size="lg"
            nativeButton={false}
            render={
              <Link to="/items/$slug" params={{ slug }} {...(lastAnchor && { hash: lastAnchor })} />
            }
            className="bg-tone-ink text-tone-field hover:bg-tone-ink/90"
          >
            Continue
          </Button>
        </div>
      </div>
      <div className="aspect-video sm:aspect-auto sm:min-h-64">
        <TopicCover topic={topic} seed={slug} />
      </div>
    </section>
  );
}
