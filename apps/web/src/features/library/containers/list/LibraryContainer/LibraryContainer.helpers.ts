import {
  ITEM_PAGE_MAX,
  ITEM_TEXT_MAX_LENGTH,
  LABEL_MAX_LENGTH,
} from "@/api/items/items.constants.ts";
import type { IItemFilters } from "@/api/items/items.interfaces.ts";
import { readInteger, readText } from "@/shared/url-params/url-params.helpers.ts";

export function toLibrarySearch(search: Record<string, unknown>): IItemFilters {
  return {
    q: readText(search["q"], ITEM_TEXT_MAX_LENGTH),
    topic: readText(search["topic"], ITEM_TEXT_MAX_LENGTH),
    label: readText(search["label"], LABEL_MAX_LENGTH),
    page: readInteger(search["page"], { min: 1, max: ITEM_PAGE_MAX }),
  };
}

export function hasFilters({ q, topic, label }: IItemFilters): boolean {
  return [q, topic, label].some((value) => value !== undefined);
}
