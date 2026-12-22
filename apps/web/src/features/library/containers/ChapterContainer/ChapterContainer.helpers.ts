import { ITEM_TEXT_MAX_LENGTH } from "@/api/items/items.constants.ts";
import type { IVideoTarget } from "@/features/library/components/ChapterFrame/ChapterFrame.interfaces.ts";
import { readInteger, readText } from "@/shared/search/search.helpers.ts";

export function toChapterSearch(search: Record<string, unknown>): IVideoTarget {
  return {
    video: readText(search["video"], ITEM_TEXT_MAX_LENGTH),
    time: readInteger(search["time"], { min: 0, max: Number.MAX_SAFE_INTEGER }),
  };
}
