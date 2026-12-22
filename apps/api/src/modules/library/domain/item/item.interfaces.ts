import type {
  IChapterSection,
  IChapterVideo,
} from "#api/modules/library/domain/chapter/chapter.interfaces";
import type { ISearchMatch } from "#api/modules/library/domain/search/search.interfaces";
import type { ITopic } from "#api/modules/library/domain/topic/topic.interfaces";

export interface IItem {
  id: number;
  slug: string;
  title: string;
  topic: string;
  isSaved: boolean;
  lastAnchor: string;
  readPercent: number;
  isCompleted: boolean;
  labels: string[];
}

export interface IItemProgress {
  lastAnchor: string;
  readPercent: number;
}

export interface IItemResult extends IItem {
  matches: ISearchMatch[];
}

export interface IItemFilters {
  label?: string | undefined;
  topic?: string | undefined;
  isSaved?: boolean | undefined;
}

export interface IItemListRequest extends IItemFilters {
  page: number;
  pageSize: number;
  q?: string | undefined;
}

export interface IItemSelection extends IItemFilters {
  expression: string;
}

export interface IItemPageRequest extends IItemSelection {
  page: number;
  pageSize: number;
}

export interface IItemPage {
  items: IItemResult[];
  page: number;
  pageSize: number;
  total: number;
}

export interface IItemFacets {
  labels: string[];
  topics: ITopic[];
}

export interface IItemChanges {
  title?: string | undefined;
  topic?: string | undefined;
  isSaved?: boolean | undefined;
  isCompleted?: boolean | undefined;
  labels?: string[] | undefined;
}

export interface IItemUpload {
  html: File;
  title: string;
  topic: string;
  labels?: string[] | undefined;
}

export interface IItemRecord {
  slug: string;
  title: string;
  topic: string;
  labels: string[] | undefined;
  sections: IChapterSection[];
  videos: IChapterVideo[];
}

export interface IItemRepository {
  findPage: (request: IItemPageRequest) => Promise<IItem[]>;
  count: (selection: IItemSelection) => Promise<number>;
  findBySlug: (slug: string) => Promise<IItem | undefined>;
  findFacets: () => Promise<IItemFacets>;
  save: (record: IItemRecord) => Promise<void>;
  update: (slug: string, changes: IItemChanges) => Promise<void>;
  saveVisit: (slug: string) => Promise<void>;
  saveProgress: (slug: string, progress: IItemProgress, isNearEnd: boolean) => Promise<boolean>;
  remove: (slug: string) => Promise<void>;
}
