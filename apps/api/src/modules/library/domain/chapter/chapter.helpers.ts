import {
  CODE_POINT_MAX,
  DECIMAL,
  ENTITY_PATTERN,
  HEXADECIMAL,
  INLINE_SPACE_PATTERN,
  LINE_BREAK_PATTERN,
  NAMED_ENTITIES,
} from "#api/modules/library/domain/chapter/chapter.constants";

function decodeCodePoint(digits: string, radix: number, entity: string): string {
  const codePoint = Number.parseInt(digits, radix);
  if (codePoint > CODE_POINT_MAX) {
    return entity;
  }
  return String.fromCodePoint(codePoint);
}

function decodeEntity(entity: string, hex?: string, decimal?: string, name?: string): string {
  if (hex) {
    return decodeCodePoint(hex, HEXADECIMAL, entity);
  }
  if (decimal) {
    return decodeCodePoint(decimal, DECIMAL, entity);
  }
  return NAMED_ENTITIES[name ?? ""] ?? entity;
}

export function toPlainText(markupText: string): string {
  return markupText
    .replace(ENTITY_PATTERN, decodeEntity)
    .replace(INLINE_SPACE_PATTERN, " ")
    .replace(LINE_BREAK_PATTERN, "\n")
    .trim();
}
