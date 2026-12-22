import {
  HTML_EXTENSION_PATTERN,
  SEARCH_TERM_PATTERN,
  SLUG_SEPARATOR_PATTERN,
  SLUG_TRIM_PATTERN,
} from "#api/modules/library/domain/item.constants";

export function isHtmlFileName(fileName: string): boolean {
  return HTML_EXTENSION_PATTERN.test(fileName);
}

export function toSlug(fileName: string): string {
  return fileName
    .replace(HTML_EXTENSION_PATTERN, "")
    .toLowerCase()
    .replace(SLUG_SEPARATOR_PATTERN, "-")
    .replace(SLUG_TRIM_PATTERN, "");
}

export function normalizeLabels(labels: string[]): string[] {
  return [...new Set(labels.map((label) => label.trim().toLowerCase()))].filter(Boolean);
}

export function toSearchExpression(query: string): string {
  const terms = query.match(SEARCH_TERM_PATTERN);
  if (!terms) {
    return "";
  }
  const phrases = terms.map((term) => `"${term}"`);
  return `${phrases.join(" ")}*`;
}
