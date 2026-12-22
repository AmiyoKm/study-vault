import { LIBRARY_RESULTS_MAX } from "#api/modules/chat/domain/library/library.constants";
import type {
  IChatLibrary,
  ILibraryMatch,
} from "#api/modules/chat/domain/library/library.interfaces";
import { libraryReader } from "#api/modules/library/library.module";
import { matchPath } from "#api/shared/routes/routes.helpers";

export const chatLibrary: IChatLibrary = {
  findOutline: libraryReader.readOutline,
  findSection: libraryReader.readSection,
  search: async (query) => {
    const items = await libraryReader.searchItems(query, LIBRARY_RESULTS_MAX);
    return items.flatMap(({ slug, title, matches }) =>
      matches.map(
        ({ heading, snippet, anchor, video }): ILibraryMatch => ({
          title,
          heading,
          text: snippet,
          slug,
          anchor,
          link: matchPath(slug, anchor, video),
        }),
      ),
    );
  },
};
