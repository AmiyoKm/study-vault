import { EBlockStatus } from "#api/modules/plan/domain/block/block.enums";

export const BLOCK_TITLE_MAX = 200;
export const BLOCK_MINUTES_MIN = 10;
export const BLOCK_MINUTES_MAX = 120;
export const WEEK_BLOCKS_MAX = 5;
export const WEEK_MINUTES_MAX = 300;
export const FINISHED_BLOCK_STATUSES = [EBlockStatus.DONE, EBlockStatus.SKIPPED];
