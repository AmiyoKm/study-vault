import { and, asc, between, eq, inArray, notInArray, type SQL, sql } from "drizzle-orm";

import { FINISHED_BLOCK_STATUSES } from "#api/modules/plan/domain/block/block.constants";
import { EBlockStatus } from "#api/modules/plan/domain/block/block.enums";
import type { IBlockRepository } from "#api/modules/plan/domain/block/block.interfaces";
import { WEEK_DAYS } from "#api/modules/plan/domain/day/day.constants";
import { studyBlocks } from "#api/modules/plan/infrastructure/block/block.schema";
import { addDays } from "#api/shared/date/date.helpers";
import { db } from "#api/shared/db/db.client";

const blockColumns = {
  id: studyBlocks.id,
  day: studyBlocks.day,
  title: studyBlocks.title,
  kind: studyBlocks.kind,
  minutes: studyBlocks.minutes,
  slug: studyBlocks.slug,
  status: studyBlocks.status,
};

function whereInWeek(weekStart: string): SQL {
  return between(studyBlocks.day, weekStart, addDays(weekStart, WEEK_DAYS - 1));
}

function whereChangeable(status: EBlockStatus): SQL {
  if (status === EBlockStatus.PLANNED) {
    return inArray(studyBlocks.status, FINISHED_BLOCK_STATUSES);
  }
  return notInArray(studyBlocks.status, FINISHED_BLOCK_STATUSES);
}

export const blockRepository: IBlockRepository = {
  findWeek: (weekStart) =>
    db
      .select(blockColumns)
      .from(studyBlocks)
      .where(whereInWeek(weekStart))
      .orderBy(asc(studyBlocks.day), asc(studyBlocks.id)),
  replaceWeek: async (weekStart, blocks) => {
    const hasResult = sql`exists (
      select 1 from ${studyBlocks}
      where ${whereInWeek(weekStart)} and ${inArray(studyBlocks.status, FINISHED_BLOCK_STATUSES)}
    )`;
    const [, created] = await db.batch([
      db.delete(studyBlocks).where(and(whereInWeek(weekStart), sql`not ${hasResult}`)),
      db
        .insert(studyBlocks)
        .select(sql`
          select null, value ->> 'day', value ->> 'title', value ->> 'kind', value ->> 'minutes',
            value ->> 'slug', ${EBlockStatus.PLANNED}, unixepoch(), unixepoch()
          from json_each(${JSON.stringify(blocks)}) where not ${hasResult}`)
        .returning({ id: studyBlocks.id }),
    ]);
    return created.length > 0;
  },
  findById: async (id) => {
    const [row] = await db
      .select(blockColumns)
      .from(studyBlocks)
      .where(eq(studyBlocks.id, id))
      .limit(1);
    return row ?? null;
  },
  change: async (id, change) => {
    const rows = await db
      .update(studyBlocks)
      .set({ ...change, updatedAt: sql`(unixepoch())` })
      .where(and(eq(studyBlocks.id, id), whereChangeable(change.status)))
      .returning({ id: studyBlocks.id });
    return rows.length > 0;
  },
};
