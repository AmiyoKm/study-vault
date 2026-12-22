import { SEARCH_TERM_PATTERN } from "#api/modules/library/domain/search/search.constants";

export function toSearchTerms(query: string): string[] {
  return query.toLowerCase().match(SEARCH_TERM_PATTERN) ?? [];
}

export function toSearchExpression(query: string): string {
  const terms = toSearchTerms(query);
  if (terms.length === 0) {
    return "";
  }
  const phrases = terms.map((term) => `"${term}"`);
  return `${phrases.join(" ")}*`;
}
