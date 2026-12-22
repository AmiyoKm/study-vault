import { SEARCH_TERM_PATTERN } from "#api/modules/library/domain/search/search.constants";

export function toSearchExpression(query: string): string {
  const terms = query.match(SEARCH_TERM_PATTERN);
  if (!terms) {
    return "";
  }
  const phrases = terms.map((term) => `"${term}"`);
  return `${phrases.join(" ")}*`;
}
