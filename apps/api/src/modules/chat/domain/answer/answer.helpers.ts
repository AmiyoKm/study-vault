import {
  HINT_REMINDER,
  LAST_STEP_PROMPT,
  TUTOR_PROMPT,
} from "#api/modules/chat/domain/answer/answer.constants";
import type { IReaderContext } from "#api/modules/chat/domain/answer/answer.interfaces";
import { SECTION_TEXT_MAX } from "#api/modules/chat/domain/library/library.constants";
import type { ISection } from "#api/modules/chat/domain/library/library.interfaces";

function describeSection(section: ISection | undefined): string {
  if (!section) {
    return "";
  }
  return `The learner reads this section:
<section heading="${section.heading}">
${section.body.slice(0, SECTION_TEXT_MAX)}
</section>`;
}

function describeSelection(selection: string): string {
  if (!selection) {
    return "";
  }
  return `The learner selected this text. The question is about it:
<selection>
${selection}
</selection>`;
}

export function buildInstructions({
  outline,
  section,
  selection,
  askedAt,
}: IReaderContext): string {
  const headings = outline.sections.map(({ anchor, heading }) => `- ${anchor}: ${heading}`);
  const chapter = `The open chapter is "${outline.title}" (slug ${outline.slug}). Its sections, as anchor and heading:
${headings.join("\n")}`;
  const time = `The learner asks at ${askedAt}. Your own knowledge is older than that.`;
  return [
    TUTOR_PROMPT,
    time,
    chapter,
    describeSection(section),
    describeSelection(selection),
    HINT_REMINDER,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function buildLastRequest(toolOutputs: unknown[]): string {
  return `This is what the tools found:
<results>
${toolOutputs.map((output) => JSON.stringify(output)).join("\n")}
</results>

${LAST_STEP_PROMPT}`;
}
