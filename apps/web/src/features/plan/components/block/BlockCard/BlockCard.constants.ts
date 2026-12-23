import { BLOCK_KIND, BLOCK_STATUS } from "@/api/weeks/weeks.constants.ts";

export const KIND_LABELS = {
  [BLOCK_KIND.SYSTEM_DESIGN]: "System design",
  [BLOCK_KIND.DSA]: "DSA",
} as const;

export const STATUS_LABELS = {
  [BLOCK_STATUS.PLANNED]: "Planned",
  [BLOCK_STATUS.DONE]: "Done",
  [BLOCK_STATUS.LATER]: "Later",
  [BLOCK_STATUS.SKIPPED]: "Skipped",
} as const;
