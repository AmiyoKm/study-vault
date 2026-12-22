import {
  BLOCK_SELECTOR,
  CHAPTER_LINK_PATTERN,
  ELEMENT_ID_PATTERN,
  EXTERNAL_LINK_PATTERN,
  HEADING_NUMBER_SELECTOR,
  SKIPPED_SELECTOR,
  VIDEO_SOURCE_PATTERN,
  VIDEO_SPACE_STYLE,
} from "#api/modules/library/domain/chapter/chapter.constants";
import type {
  IChapterParser,
  IChapterSection,
} from "#api/modules/library/domain/chapter/chapter.interfaces";
import { toSlug } from "#api/modules/library/domain/item/item.helpers";
import { toPlainText } from "#api/modules/library/domain/text/text.helpers";
import { itemPagePath } from "#api/shared/routes/routes.helpers";

function decodeFileName(name: string): string {
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

function linkAttributes(href: string): Record<string, string> {
  const { name, hash = "" } = CHAPTER_LINK_PATTERN.exec(href)?.groups ?? {};
  if (name) {
    const slug = toSlug(decodeFileName(name));
    if (slug) {
      return { href: `${itemPagePath(slug)}${hash}`, target: "_top" };
    }
  }
  if (EXTERNAL_LINK_PATTERN.test(href)) {
    return { target: "_blank", rel: "noopener" };
  }
  return {};
}

function collectIds(rawHtml: string): Set<string> {
  const ids = new Set<string>();
  for (const match of rawHtml.matchAll(ELEMENT_ID_PATTERN)) {
    const id = (
      match.groups?.["double"] ??
      match.groups?.["single"] ??
      match.groups?.["bare"] ??
      ""
    ).trim();
    if (id) {
      ids.add(id);
    }
  }
  return ids;
}

function nextSectionId(usedIds: Set<string>, start: number): string {
  let index = start;
  while (usedIds.has(`section-${index}`)) {
    index += 1;
  }
  const id = `section-${index}`;
  usedIds.add(id);
  return id;
}

function toPlainSection({ anchor, heading, body }: IChapterSection): IChapterSection {
  return { anchor, heading: toPlainText(heading), body: toPlainText(body) };
}

function createRewriter(
  usedIds: Set<string>,
  sections: IChapterSection[],
  videoSections: Map<string, IChapterSection>,
): HTMLRewriter {
  let section = sections[0] ?? { anchor: "", heading: "", body: "" };
  let skippedDepth = 0;

  return new HTMLRewriter()
    .on("head", {
      element: (head) => {
        head.append(VIDEO_SPACE_STYLE, { html: true });
      },
    })
    .on("body", {
      text: ({ text }) => {
        if (skippedDepth === 0) {
          section.body += text;
        }
      },
    })
    .on(BLOCK_SELECTOR, {
      element: () => {
        section.body += "\n";
      },
    })
    .on(SKIPPED_SELECTOR, {
      element: (element) => {
        skippedDepth += 1;
        element.onEndTag(() => {
          skippedDepth -= 1;
        });
      },
    })
    .on("h2, h3", {
      element: (heading) => {
        const existing = heading.getAttribute("id")?.trim();
        const anchor = existing || nextSectionId(usedIds, sections.length);
        usedIds.add(anchor);
        heading.setAttribute("id", anchor);
        section = { anchor, heading: "", body: "" };
        sections.push(section);
      },
      text: ({ text }) => {
        section.heading += text;
      },
    })
    .on(HEADING_NUMBER_SELECTOR, {
      element: (number) => {
        number.onEndTag(() => {
          section.heading += " ";
        });
      },
    })
    .on("a[href]", {
      element: (link) => {
        const attributes = Object.entries(linkAttributes(link.getAttribute("href") ?? ""));
        for (const [name, value] of attributes) {
          link.setAttribute(name, value);
        }
      },
    })
    .on("video[src], video source[src]", {
      element: (video) => {
        const [, name] = VIDEO_SOURCE_PATTERN.exec(video.getAttribute("src") ?? "") ?? [];
        if (name && !videoSections.has(name)) {
          videoSections.set(name, section);
        }
      },
    });
}

export const chapterParser: IChapterParser = {
  parse: async (html) => {
    const rawHtml = await html.text();
    const usedIds = collectIds(rawHtml);
    const sections: IChapterSection[] = [{ anchor: "", heading: "", body: "" }];
    const videoSections = new Map<string, IChapterSection>();
    const rewriter = createRewriter(usedIds, sections, videoSections);
    const rewritten = await rewriter.transform(new Response(rawHtml)).text();

    return {
      html: rewritten,
      sections: sections.map(toPlainSection),
      videos: [...videoSections].map(([fileName, { heading }]) => ({
        fileName,
        title: toPlainText(heading),
      })),
    };
  },
};
