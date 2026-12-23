import { and, eq, inArray, isNull, lte, or, sql } from "drizzle-orm";

import {
  CLAIM_SECONDS,
  EVENING_SLOTS,
  SLOT_SECONDS,
} from "#api/modules/plan/domain/evening/evening.constants";
import type { IEveningRepository } from "#api/modules/plan/domain/evening/evening.interfaces";
import { ETaskStatus } from "#api/modules/plan/domain/task/task.enums";
import { evenings } from "#api/modules/plan/infrastructure/evening/evening.schema";
import { tasks } from "#api/modules/plan/infrastructure/task/task.schema";
import { SECOND_MS } from "#api/shared/date/date.constants";
import { db } from "#api/shared/db/db.client";

export const eveningRepository: IEveningRepository = {
  open: async (day, startsAt) => {
    const [, [row]] = await db.batch([
      db
        .insert(evenings)
        .values({
          day,
          sendAt: sql`${startsAt / SECOND_MS} + abs(random() % ${EVENING_SLOTS}) * ${SLOT_SECONDS}`,
        })
        .onConflictDoNothing(),
      db.select().from(evenings).where(eq(evenings.day, day)),
    ]);
    return { sendAt: (row?.sendAt ?? 0) * SECOND_MS, isSent: Boolean(row?.sentAt) };
  },
  claim: async (day, now) => {
    const claimedAt = now / SECOND_MS;
    const rows = await db
      .update(evenings)
      .set({ claimedAt })
      .where(
        and(
          eq(evenings.day, day),
          isNull(evenings.sentAt),
          or(isNull(evenings.claimedAt), lte(evenings.claimedAt, claimedAt - CLAIM_SECONDS)),
        ),
      )
      .returning({ day: evenings.day });
    return rows.length > 0;
  },
  release: async (day, now) => {
    await db
      .update(evenings)
      .set({ claimedAt: null })
      .where(and(eq(evenings.day, day), eq(evenings.claimedAt, now / SECOND_MS)));
  },
  finish: async (day, now, taskIds) => {
    await db.batch([
      db
        .update(evenings)
        .set({ sentAt: now / SECOND_MS })
        .where(eq(evenings.day, day)),
      db
        .update(tasks)
        .set({ status: ETaskStatus.SENT, updatedAt: sql`(unixepoch())` })
        .where(and(inArray(tasks.id, taskIds), eq(tasks.status, ETaskStatus.QUEUED))),
    ]);
  },
};
