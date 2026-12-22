import { and, asc, eq, isNull, sql } from "drizzle-orm";

import {
  SEARCH_MATCHES_PER_ITEM,
  SEARCH_SNIPPET_TOKENS,
} from "#api/modules/library/domain/search/search.constants";
import type {
  ISearchMatch,
  ISearchRepository,
  ISearchRow,
} from "#api/modules/library/domain/search/search.interfaces";
import { items } from "#api/modules/library/infrastructure/item/item.schema";
import { search } from "#api/modules/library/infrastructure/search/search.table";
import { db } from "#api/shared/db/db.client";

const headingColumns = {
  anchor: sql<string>`${search.anchor}`,
  heading: search.heading,
};

function toVideo({ videoName, videoPosition, startSeconds }: ISearchRow): ISearchMatch["video"] {
  if (videoName === null || videoPosition === null || startSeconds === null) {
    return null;
  }
  return { fileName: videoName, position: videoPosition, startSeconds };
}

function toMatch(row: ISearchRow): ISearchMatch {
  return {
    heading: row.heading,
    snippet: row.snippet,
    anchor: row.anchor ?? "",
    video: toVideo(row),
  };
}

export const searchRepository: ISearchRepository = {
  findMatches: async (expression, itemIds) => {
    if (!expression || itemIds.length === 0) {
      return new Map();
    }
    const rows = await db.all<ISearchRow>(sql`
      with hits as materialized (
        select rowid as id, item_id, video_id, anchor, start_seconds, heading,
          snippet(search, 5, '', '', '…', ${SEARCH_SNIPPET_TOKENS}) as snippet, rank as score
        from search where search match ${expression}
      ), ranked as (
        select *, row_number() over (partition by item_id order by score, id) as place
        from hits where item_id in (select value from json_each(${JSON.stringify(itemIds)}))
      )
      select ranked.item_id as itemId, ranked.anchor, ranked.snippet,
        coalesce(videos.title, ranked.heading) as heading,
        ranked.start_seconds as startSeconds, videos.file_name as videoName,
        videos.position as videoPosition
      from ranked left join videos on videos.id = ranked.video_id
      where place <= ${SEARCH_MATCHES_PER_ITEM}
      order by ranked.item_id, place`);
    const grouped = Map.groupBy(rows, (row) => row.itemId);
    return new Map([...grouped].map(([itemId, group]) => [itemId, group.map(toMatch)]));
  },
  findSections: (itemId) =>
    db
      .select(headingColumns)
      .from(search)
      .where(and(eq(search.itemId, itemId), isNull(search.videoId)))
      .orderBy(asc(sql`search.rowid`)),
  findSection: async (slug, anchor) => {
    const [section] = await db
      .select({ ...headingColumns, body: search.body })
      .from(search)
      .innerJoin(items, eq(items.id, search.itemId))
      .where(and(eq(items.slug, slug), isNull(search.videoId), eq(search.anchor, anchor)))
      .limit(1);
    return section;
  },
};
