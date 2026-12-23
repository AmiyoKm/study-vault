import { t } from "elysia";

import {
  BLOCK_MINUTES_MAX,
  BLOCK_MINUTES_MIN,
  BLOCK_TITLE_MAX,
  WEEK_BLOCKS_MAX,
} from "#api/modules/plan/domain/block/block.constants";
import { EBlockKind, EBlockStatus } from "#api/modules/plan/domain/block/block.enums";
import { SLUG_MAX } from "#api/modules/plan/http/block/block.constants";
import { SLUG_PATTERN, TEXT_PATTERN } from "#api/shared/http/http.constants";

const dayField = t.String({ format: "date" });

export const weekParams = t.Object({ weekStart: dayField });

export const weekBody = t.Object({
  blocks: t.Array(
    t.Object({
      day: dayField,
      title: t.String({ maxLength: BLOCK_TITLE_MAX, pattern: TEXT_PATTERN }),
      kind: t.Enum(EBlockKind),
      minutes: t.Integer({ minimum: BLOCK_MINUTES_MIN, maximum: BLOCK_MINUTES_MAX }),
      slug: t.String({ maxLength: SLUG_MAX, pattern: SLUG_PATTERN }),
    }),
    { minItems: 1, maxItems: WEEK_BLOCKS_MAX },
  ),
});

export const blockBody = t.Union([
  t.Object({ status: t.Literal(EBlockStatus.LATER), day: dayField }),
  t.Object({
    status: t.Union([
      t.Literal(EBlockStatus.PLANNED),
      t.Literal(EBlockStatus.DONE),
      t.Literal(EBlockStatus.SKIPPED),
    ]),
  }),
]);

export const weekResponse = t.Object({
  weekStart: dayField,
  today: dayField,
  blocks: t.Array(
    t.Object({
      id: t.Integer(),
      day: dayField,
      title: t.String({ maxLength: BLOCK_TITLE_MAX }),
      kind: t.Enum(EBlockKind),
      minutes: t.Integer(),
      slug: t.String({ maxLength: SLUG_MAX }),
      status: t.Enum(EBlockStatus),
    }),
  ),
  doneCount: t.Integer(),
  doneMinutes: t.Integer(),
  plannedMinutes: t.Integer(),
  laterDays: t.Array(dayField),
});

export const weekSaveResponse = t.Object({ week: weekResponse, isNotified: t.Boolean() });
