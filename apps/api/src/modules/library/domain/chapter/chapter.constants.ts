export const CHAPTER_LINK_PATTERN = /^(?:\.?\/)?(?<slug>[a-z0-9-]+)\.html(?<hash>#.*)?$/u;
export const EXTERNAL_LINK_PATTERN = /^https?:\/\//u;
export const VIDEO_SOURCE_PATTERN = /^\/media\/(?<name>[A-Za-z0-9][\w.-]*\.mp4)$/u;

export const BLOCK_SELECTOR =
  "p, li, tr, td, th, pre, div, br, h4, h5, h6, dt, dd, summary, figcaption, blockquote";
export const SKIPPED_SELECTOR = "h1, h2, h3, script, style, svg, nav, button";

export const VIDEO_SPACE_STYLE = "<style>video { aspect-ratio: auto 16 / 9; }</style>";

export const HEADING_NUMBER_SELECTOR = "h2 > span:first-child, h3 > span:first-child";
