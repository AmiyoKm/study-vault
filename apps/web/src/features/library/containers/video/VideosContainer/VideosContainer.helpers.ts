import { ITEM_TEXT_MAX_LENGTH } from "@/api/items/items.constants.ts";
import type { IVideoFilters } from "@/api/videos/videos.interfaces.ts";
import { readText, toPageSearch } from "@/shared/url-params/url-params.helpers.ts";

export function toVideoSearch(search: Record<string, unknown>): IVideoFilters {
  return { q: readText(search["q"], ITEM_TEXT_MAX_LENGTH), ...toPageSearch(search) };
}
