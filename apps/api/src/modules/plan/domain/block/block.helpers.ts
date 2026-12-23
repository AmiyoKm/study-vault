import { WEEK_MINUTES_MAX } from "#api/modules/plan/domain/block/block.constants";
import { EBlockStatus } from "#api/modules/plan/domain/block/block.enums";
import type { IBlock, IBlockCreate, IWeek } from "#api/modules/plan/domain/block/block.interfaces";
import { STUDY_DAYS } from "#api/modules/plan/domain/day/day.constants";
import { toWeekStart } from "#api/modules/plan/domain/day/day.helpers";
import { EPlanErrors } from "#api/modules/plan/domain/plan/plan.enums";
import { addDays } from "#api/shared/date/date.helpers";

function sumMinutes(blocks: Pick<IBlock, "minutes">[]): number {
  return blocks.reduce((total, { minutes }) => total + minutes, 0);
}

function listStudyDays(weekStart: string): string[] {
  return Array.from({ length: STUDY_DAYS }, (_, index) => addDays(weekStart, index));
}

export function listLaterDays(weekStart: string, today: string): string[] {
  return listStudyDays(weekStart).filter((day) => day >= today);
}

export function findWeekProblem(weekStart: string, blocks: IBlockCreate[]): EPlanErrors | null {
  if (toWeekStart(weekStart) !== weekStart) {
    return EPlanErrors.INVALID_WEEK;
  }
  const studyDays = listStudyDays(weekStart);
  if (blocks.some(({ day }) => !studyDays.includes(day))) {
    return EPlanErrors.INVALID_DAY;
  }
  if (new Set(blocks.map(({ day }) => day)).size < blocks.length) {
    return EPlanErrors.DUPLICATE_DAY;
  }
  if (sumMinutes(blocks) > WEEK_MINUTES_MAX) {
    return EPlanErrors.WEEK_TOO_LONG;
  }
  return null;
}

export function toWeek(weekStart: string, today: string, blocks: IBlock[]): IWeek {
  const done = blocks.filter(({ status }) => status === EBlockStatus.DONE);
  return {
    weekStart,
    today,
    blocks,
    doneCount: done.length,
    doneMinutes: sumMinutes(done),
    plannedMinutes: sumMinutes(blocks),
    laterDays: listLaterDays(weekStart, today),
  };
}
