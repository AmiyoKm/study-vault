import { sql } from "drizzle-orm";

import {
  SEARCH_MATCHES_PER_ITEM,
  SEARCH_SNIPPET_TOKENS,
} from "#api/modules/library/domain/search/search.constants";
import type {
  ISearchMatch,
  ISearchRepository,
  ISearchRow,
} from "#api/modules/library/domain/search/search.interfaces";
import { db } from "#api/shared/db/db.client";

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
    const itemIdsJson = JSON.stringify(itemIds);
    const rows = await db.all<ISearchRow>(sql`
      with hits as materialized (
        select rowid as id, item_id, video_id, anchor, start_seconds, heading,
          0 as keep_heading, 0 as source_band,
          snippet(search, 5, '', '', '…', ${SEARCH_SNIPPET_TOKENS}) as snippet, rank as score
        from search
        where search match ${expression}
          and item_id in (select value from json_each(${itemIdsJson}))
        union all
        select 1000000000 + annotations.id as id, annotations.item_id, annotations.video_id,
          annotations.anchor, annotations.timestamp_seconds as start_seconds,
          case
            when trim(annotations.note) != '' then 'Note'
            when annotations.kind = 'bookmark' then 'Bookmark'
            else 'Highlight'
          end as heading,
          1 as keep_heading, 1 as source_band,
          snippet(annotations_search, -1, '', '', '…', ${SEARCH_SNIPPET_TOKENS}) as snippet,
          annotations_search.rank as score
        from annotations_search
        inner join annotations on annotations.id = annotations_search.annotation_id
        where annotations_search match ${expression}
          and annotations.item_id in (select value from json_each(${itemIdsJson}))
      ), ranked as (
        select *, row_number() over (partition by item_id order by source_band, score, id) as place
        from hits
      )
      select ranked.item_id as itemId, ranked.anchor, ranked.snippet,
        case
          when ranked.keep_heading = 1 then ranked.heading
          else coalesce(videos.title, ranked.heading)
        end as heading,
        ranked.start_seconds as startSeconds, videos.file_name as videoName,
        videos.position as videoPosition
      from ranked left join videos on videos.id = ranked.video_id
      where place <= ${SEARCH_MATCHES_PER_ITEM}
      order by ranked.item_id, place`);
    const grouped = Map.groupBy(rows, (row) => row.itemId);
    return new Map([...grouped].map(([itemId, group]) => [itemId, group.map(toMatch)]));
  },
};
