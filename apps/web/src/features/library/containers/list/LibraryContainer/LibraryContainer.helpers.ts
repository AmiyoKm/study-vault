import { ITEM_TEXT_MAX_LENGTH, LABEL_MAX_LENGTH } from "@/api/items/items.constants.ts";
import type { IItemFilters } from "@/api/items/items.interfaces.ts";
import { readText, toPageSearch } from "@/shared/url-params/url-params.helpers.ts";

export function toLibrarySearch(search: Record<string, unknown>): IItemFilters {
  return {
    q: readText(search["q"], ITEM_TEXT_MAX_LENGTH),
    topic: readText(search["topic"], ITEM_TEXT_MAX_LENGTH),
    label: readText(search["label"], LABEL_MAX_LENGTH),
    ...toPageSearch(search),
  };
}

export function hasFilters({ q, topic, label }: IItemFilters): boolean {
  return [q, topic, label].some((value) => value !== undefined);
}
