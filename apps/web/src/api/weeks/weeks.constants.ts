import { EBlockKind, EBlockStatus } from "@study-vault/api/plan/block-enums";

export const BLOCK_KIND = {
  SYSTEM_DESIGN: EBlockKind.SYSTEM_DESIGN,
  DSA: EBlockKind.DSA,
} as const;

export const BLOCK_STATUS = {
  PLANNED: EBlockStatus.PLANNED,
  DONE: EBlockStatus.DONE,
  LATER: EBlockStatus.LATER,
  SKIPPED: EBlockStatus.SKIPPED,
} as const;
