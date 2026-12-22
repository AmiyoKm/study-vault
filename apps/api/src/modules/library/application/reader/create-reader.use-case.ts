import { listItems } from "#api/modules/library/application/item/list-items.use-case";
import { getOutline } from "#api/modules/library/application/reader/get-outline.use-case";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import type { ILibraryReader } from "#api/modules/library/domain/reader/reader.interfaces";

export function createReader(library: ILibrary): ILibraryReader {
  return {
    readOutline: (slug) => getOutline(library, slug),
    readSection: library.chapters.findSection,
    searchItems: async (query, limit) => {
      const { items } = await listItems(library, { q: query, page: 1, pageSize: limit });
      return items;
    },
  };
}
