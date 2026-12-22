import type {
  IChapterSection,
  ISectionHeading,
} from "#api/modules/library/domain/chapter/chapter.interfaces";
import type { IItem, IItemResult } from "#api/modules/library/domain/item/item.interfaces";

export interface IItemOutline extends IItem {
  sections: ISectionHeading[];
}

export interface ILibraryReader {
  readOutline: (slug: string) => Promise<IItemOutline>;
  readSection: (slug: string, anchor: string) => Promise<IChapterSection | undefined>;
  searchItems: (query: string, limit: number) => Promise<IItemResult[]>;
}
