import {
  BLOCK_SELECTOR,
  CHAPTER_LINK_PATTERN,
  EXTERNAL_LINK_PATTERN,
  SKIPPED_SELECTOR,
  VIDEO_SOURCE_PATTERN,
  VIDEO_SPACE_STYLE,
} from "#api/modules/library/domain/chapter.constants";
import { toPlainText } from "#api/modules/library/domain/chapter.helpers";
import type { IChapterSection } from "#api/modules/library/domain/chapter.interfaces";
import type { IChapterParser } from "#api/modules/library/domain/library.interfaces";
import { itemPagePath } from "#api/shared/routes/routes.helpers";

function linkAttributes(href: string): Record<string, string> {
  const [, slug, hash = ""] = CHAPTER_LINK_PATTERN.exec(href) ?? [];
  if (slug) {
    return { href: `${itemPagePath(slug)}${hash}`, target: "_top" };
  }
  if (EXTERNAL_LINK_PATTERN.test(href)) {
    return { target: "_blank", rel: "noopener" };
  }
  return {};
}

export const chapterParser: IChapterParser = {
  parse: async (html) => {
    let section: IChapterSection = { anchor: "", heading: "", body: "" };
    let skippedDepth = 0;
    const sections = [section];
    const videoNames = new Set<string>();

    const rewriter = new HTMLRewriter()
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
          const anchor = heading.getAttribute("id") ?? `section-${sections.length}`;
          heading.setAttribute("id", anchor);
          section = { anchor, heading: "", body: "" };
          sections.push(section);
        },
        text: ({ text }) => {
          section.heading += text;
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
          if (name) {
            videoNames.add(name);
          }
        },
      });

    const rewritten = await rewriter.transform(new Response(html.stream())).text();
    return {
      html: rewritten,
      sections: sections.map(({ anchor, heading, body }) => ({
        anchor,
        heading: toPlainText(heading),
        body: toPlainText(body),
      })),
      videoNames: [...videoNames],
    };
  },
};
