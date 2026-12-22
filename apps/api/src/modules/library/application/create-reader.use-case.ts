import { getOutline } from "#api/modules/library/application/get-outline.use-case";
import { listItems } from "#api/modules/library/application/list-items.use-case";
import type { ILibrary, ILibraryReader } from "#api/modules/library/domain/library.interfaces";

export function createReader(library: ILibrary): ILibraryReader {
  return {
    readOutline: (slug) => getOutline(library, slug),
    readSection: library.search.findSection,
    searchItems: async (query, limit) => {
      const { items } = await listItems(library, { q: query, page: 1, pageSize: limit });
      return items;
    },
  };
}
