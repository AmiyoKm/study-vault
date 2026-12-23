import { Link } from "@tanstack/react-router";

import { Heading } from "@/components/layout/Heading/index.ts";
import { TopicIcon } from "@/components/topic/TopicIcon/index.ts";
import { focusElement } from "@/features/library/components/review/ReviewCard/ReviewCard.helpers.ts";
import type { IReviewCardProps } from "@/features/library/components/review/ReviewCard/ReviewCard.interfaces.ts";
import { toTopicStyle } from "@/shared/topic/topic.helpers.ts";

export function ReviewCard({
  card: { topic, icon, itemSlug, itemTitle, prompt, answer },
  isRevealed,
}: IReviewCardProps) {
  return (
    <article
      data-tone={toTopicStyle(topic).tone}
      className="bg-tone-field text-tone-ink flex flex-col gap-4 rounded-xl p-5 sm:p-8"
    >
      <div className="flex items-center gap-2 text-sm font-semibold">
        <TopicIcon topic={topic} icon={icon} />
        {topic}
      </div>
      <div
        ref={focusElement}
        tabIndex={-1}
        className="scroll-mt-28 wrap-break-word whitespace-pre-wrap outline-none"
      >
        <Heading variant="section">{prompt}</Heading>
      </div>
      {isRevealed && (
        <div
          ref={focusElement}
          tabIndex={-1}
          className="border-tone/40 flex flex-col gap-4 border-t pt-4 outline-none"
        >
          <p className="wrap-break-word whitespace-pre-wrap">{answer}</p>
          {itemSlug && (
            <Link
              to="/items/$slug"
              params={{ slug: itemSlug }}
              target="_blank"
              className="text-sm underline underline-offset-4"
            >
              {itemTitle}
            </Link>
          )}
        </div>
      )}
    </article>
  );
}
