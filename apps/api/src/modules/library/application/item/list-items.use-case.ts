import type { IItemListRequest, IItemPage } from "#api/modules/library/domain/item/item.interfaces";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import { toSearchExpression } from "#api/modules/library/domain/search/search.helpers";

export async function listItems(
  { items, search }: ILibrary,
  { page, pageSize, q = "", ...filters }: IItemListRequest,
): Promise<IItemPage> {
  const expression = toSearchExpression(q);
  if (q.trim() && !expression) {
    return { items: [], page, pageSize, total: 0 };
  }
  const [found, total] = await Promise.all([
    items.findPage({ ...filters, expression, page, pageSize }),
    items.count({ ...filters, expression }),
  ]);
  const matches = await search.findMatches(
    expression,
    found.map((item) => item.id),
  );
  return {
    items: found.map((item) => ({ ...item, matches: matches.get(item.id) ?? [] })),
    page,
    pageSize,
    total,
  };
}
