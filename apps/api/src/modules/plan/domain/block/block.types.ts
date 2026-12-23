import type { EBlockStatus } from "#api/modules/plan/domain/block/block.enums";

export type TBlockChange =
  | { status: EBlockStatus.LATER; day: string }
  | { status: Exclude<EBlockStatus, EBlockStatus.LATER> };
