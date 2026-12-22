import type { ICoverGrid, ICoverShape, ISpread } from "@/shared/cover/cover.interfaces.ts";

export const COVER_VIEW_BOX = "0 0 160 100";

export const COLUMNS_GRID: ICoverGrid = {
  columns: 12,
  rows: 7,
  left: 8,
  top: 8,
  stepX: 12.2,
  stepY: 12.4,
  width: 10,
  height: 10.2,
  radius: 1.5,
};
export const HOT_COLUMNS: ISpread[] = [
  { min: 2, span: 3 },
  { min: 6, span: 4 },
];
export const HOT_OPACITY = 0.95;
export const COLD_OPACITY: ISpread = { min: 0.13, span: 0.12 };

export const LOG_GRID: ICoverGrid = {
  columns: 13,
  rows: 4,
  left: 8,
  top: 14,
  stepX: 11.2,
  stepY: 19,
  width: 9.4,
  height: 14,
  radius: 1.5,
};
export const LOG_WRITTEN: ISpread = { min: 6, span: 7 };
export const LOG_READ_SHARE: ISpread = { min: 0.4, span: 0.5 };
export const LOG_OPACITY: Record<"offset" | "read" | "written" | "empty", number> = {
  offset: 1,
  read: 0.5,
  written: 0.28,
  empty: 0.08,
};

export const SLOTS_GRID: ICoverGrid = {
  columns: 14,
  rows: 8,
  left: 8.5,
  top: 8.5,
  stepX: 10.4,
  stepY: 10.6,
  width: 8,
  height: 8,
  radius: 4,
};
export const SLOT_LEVELS = [
  { above: 0.86, opacity: 1 },
  { above: 0.6, opacity: 0.45 },
];
export const SLOT_EMPTY_OPACITY = 0.13;

export const JOBS_GRID: ICoverGrid = {
  columns: 8,
  rows: 3,
  left: 19,
  top: 19,
  stepX: 13,
  stepY: 26,
  width: 10,
  height: 10,
  radius: 5,
};
export const WORKERS_GRID: ICoverGrid = {
  columns: 1,
  rows: 3,
  left: 126,
  top: 14,
  stepX: 0,
  stepY: 26,
  width: 24,
  height: 20,
  radius: 5,
};
export const LANE_JOBS: ISpread = { min: 4, span: 5 };
export const JOB_OPACITY = { first: 1, waiting: 0.55, fade: 0.045 };
export const BUSY_WORKER = 1;
export const WORKER_OPACITY = { busy: 1, idle: 0.45 };

export const LEDGER = { rows: 6, top: 10, stepY: 11.4, height: 7, radius: 1.5 };
export const LEDGER_EDGES = { debit: 76, credit: 84 };
export const LEDGER_AMOUNT: ISpread = { min: 20, span: 48 };
export const LEDGER_MIRROR = 0.55;
export const LEDGER_OPACITY = { entry: 0.85, mirror: 0.2 };
export const LEDGER_FRAME: ICoverShape[] = [
  { x: 79.4, y: 8, width: 1.2, height: 84, radius: 0, opacity: 0.6 },
  { x: 24, y: 82, width: 52, height: 8, radius: 1.5, opacity: 1 },
  { x: 84, y: 82, width: 52, height: 8, radius: 1.5, opacity: 1 },
];

export const TREE_BRANCHES = 3;
export const TREE_LEAVES = 3;
export const TREE_FRAME: ICoverShape[] = [
  { x: 65.1, y: 12, width: 30, height: 13, radius: 2, opacity: 1 },
  { x: 79.3, y: 25, width: 1.6, height: 9, radius: 0, opacity: 0.45 },
  { x: 30.1, y: 34, width: 100, height: 1.6, radius: 0, opacity: 0.45 },
];
export const TREE_BRANCH_GRIDS: ICoverGrid[] = [
  { left: 30.1, top: 35.6, width: 1.6, height: 8.4, radius: 0 },
  { left: 17.9, top: 44, width: 26, height: 12, radius: 2 },
  { left: 30.1, top: 56, width: 1.6, height: 6, radius: 0 },
  { left: 13.7, top: 62, width: 34.4, height: 1.6, radius: 0 },
].map((shape) => ({ ...shape, columns: TREE_BRANCHES, rows: 1, stepX: 49.2, stepY: 0 }));
export const TREE_LEAF_GRIDS: ICoverGrid[] = [
  { left: 13.7, top: 63.6, width: 1.6, height: 7.4, radius: 0 },
  { left: 8, top: 71, width: 13, height: 17, radius: 2 },
].map((shape) => ({
  ...shape,
  columns: TREE_BRANCHES * TREE_LEAVES,
  rows: 1,
  stepX: 16.4,
  stepY: 0,
}));
export const TREE_OPACITY = { active: 1, branch: 0.35 };
export const TREE_LEAF_OPACITY: ISpread = { min: 0.14, span: 0.3 };

export const SPINES = { count: 14, left: 8, stepX: 10.4, width: 8, bottom: 92, radius: 1.5 };
export const SPINE_HEIGHT: ISpread = { min: 40, span: 44 };
export const SPINE_OPACITY: ISpread = { min: 0.25, span: 0.65 };
