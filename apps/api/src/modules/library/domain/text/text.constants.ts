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
