import type { ISearchMatch } from "#api/modules/library/domain/search.interfaces";

export interface IItem {
  id: number;
  slug: string;
  title: string;
  topic: string;
  day: number | null;
  labels: string[];
}

export interface IItemResult extends IItem {
  matches: ISearchMatch[];
}

export interface IItemFilters {
  label?: string | undefined;
  topic?: string | undefined;
  day?: number | undefined;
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
  topics: string[];
  days: number[];
}

export interface IItemChanges {
  title?: string | undefined;
  topic?: string | undefined;
  day?: number | null | undefined;
  labels?: string[] | undefined;
}

export interface IItemUpload {
  html: File;
  title: string;
  topic: string;
  day?: number | undefined;
  labels?: string[] | undefined;
}
