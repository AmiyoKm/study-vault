import type {
  IChapterSection,
  ISectionHeading,
} from "#api/modules/library/domain/chapter/chapter.interfaces";

export interface ISearchMatchVideo {
  fileName: string;
  position: number;
  startSeconds: number;
}

export interface ISearchMatch {
  heading: string;
  snippet: string;
  anchor: string;
  video: ISearchMatchVideo | null;
}

export interface ISearchRow {
  itemId: number;
  anchor: string | null;
  heading: string;
  snippet: string;
  startSeconds: number | null;
  videoName: string | null;
  videoPosition: number | null;
}

export interface ISearchRepository {
  findMatches: (expression: string, itemIds: number[]) => Promise<Map<number, ISearchMatch[]>>;
  findSections: (itemId: number) => Promise<ISectionHeading[]>;
  findSection: (slug: string, anchor: string) => Promise<IChapterSection | undefined>;
}
