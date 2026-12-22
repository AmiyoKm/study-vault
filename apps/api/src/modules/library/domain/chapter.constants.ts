export const CHAPTER_LINK_PATTERN = /^(?:\.?\/)?(?<slug>[a-z0-9-]+)\.html(?<hash>#.*)?$/u;
export const EXTERNAL_LINK_PATTERN = /^https?:\/\//u;
export const VIDEO_SOURCE_PATTERN = /^\/media\/(?<name>[A-Za-z0-9][\w.-]*\.mp4)$/u;

export const BLOCK_SELECTOR =
  "p, li, tr, td, th, pre, div, br, h4, h5, h6, dt, dd, summary, figcaption, blockquote";
export const SKIPPED_SELECTOR = "h1, h2, h3, script, style, svg, nav, button";

export const ENTITY_PATTERN =
  /&(?:#x(?<hex>[0-9a-f]{1,6})|#(?<decimal>\d{1,7})|(?<name>[a-z]+));/giu;
export const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rarr: "→",
  larr: "←",
  hellip: "…",
  times: "×",
  ndash: "–",
  mdash: "\u2014",
};

export const DECIMAL = 10;
export const HEXADECIMAL = 16;
export const CODE_POINT_MAX = 0x10_ff_ff;

export const INLINE_SPACE_PATTERN = /[^\S\n]+/gu;
export const LINE_BREAK_PATTERN = /\s*\n\s*/gu;

export const VIDEO_SPACE_STYLE = "<style>video { aspect-ratio: auto 16 / 9; }</style>";
