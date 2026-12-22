import {
  BUSY_WORKER,
  COLD_OPACITY,
  COLUMNS_GRID,
  HOT_COLUMNS,
  HOT_OPACITY,
  JOB_OPACITY,
  JOBS_GRID,
  LANE_JOBS,
  LEDGER,
  LEDGER_AMOUNT,
  LEDGER_EDGES,
  LEDGER_FRAME,
  LEDGER_MIRROR,
  LEDGER_OPACITY,
  LOG_GRID,
  LOG_OPACITY,
  LOG_READ_SHARE,
  LOG_WRITTEN,
  SLOT_EMPTY_OPACITY,
  SLOT_LEVELS,
  SLOTS_GRID,
  SPINE_HEIGHT,
  SPINE_OPACITY,
  SPINES,
  TREE_BRANCH_GRIDS,
  TREE_BRANCHES,
  TREE_FRAME,
  TREE_LEAF_GRIDS,
  TREE_LEAF_OPACITY,
  TREE_LEAVES,
  TREE_OPACITY,
  WORKER_OPACITY,
  WORKERS_GRID,
} from "@/shared/cover/cover.constants.ts";
import type { ICoverGrid, ICoverShape, ILogRow, ISpread } from "@/shared/cover/cover.interfaces.ts";
import { createRandom } from "@/shared/seed/seed.helpers.ts";
import { EMotif } from "@/shared/topic/topic.enums.ts";

function pickNumber(random: () => number, { min, span }: ISpread): number {
  return min + random() * span;
}

function pickInteger(random: () => number, spread: ISpread): number {
  return Math.floor(pickNumber(random, spread));
}

function drawGrid(
  { columns, rows, left, top, stepX, stepY, width, height, radius }: ICoverGrid,
  toOpacity: (column: number, row: number) => number,
): ICoverShape[] {
  return Array.from({ length: columns * rows }, (_, index) => {
    const row = index % rows;
    const column = Math.floor(index / rows);
    return {
      x: left + column * stepX,
      y: top + row * stepY,
      width,
      height,
      radius,
      opacity: toOpacity(column, row),
    };
  });
}

function drawColumns(random: () => number): ICoverShape[] {
  const hot = HOT_COLUMNS.map((spread) => pickInteger(random, spread));
  return drawGrid(COLUMNS_GRID, (column) => {
    if (hot.includes(column)) {
      return HOT_OPACITY;
    }
    return pickNumber(random, COLD_OPACITY);
  });
}

function toLogOpacity(column: number, { written, offset }: ILogRow): number {
  if (column === offset) {
    return LOG_OPACITY.offset;
  }
  if (column < offset) {
    return LOG_OPACITY.read;
  }
  if (column < written) {
    return LOG_OPACITY.written;
  }
  return LOG_OPACITY.empty;
}

function drawLog(random: () => number): ICoverShape[] {
  const logs = Array.from({ length: LOG_GRID.rows }, () => {
    const written = pickInteger(random, LOG_WRITTEN);
    return { written, offset: Math.floor(written * pickNumber(random, LOG_READ_SHARE)) };
  });
  return logs.flatMap((log, row) =>
    drawGrid({ ...LOG_GRID, rows: 1, top: LOG_GRID.top + row * LOG_GRID.stepY }, (column) =>
      toLogOpacity(column, log),
    ),
  );
}

function drawSlots(random: () => number): ICoverShape[] {
  return drawGrid(SLOTS_GRID, () => {
    const value = random();
    return SLOT_LEVELS.find(({ above }) => value > above)?.opacity ?? SLOT_EMPTY_OPACITY;
  });
}

function toJobOpacity(place: number): number {
  if (place === 0) {
    return JOB_OPACITY.first;
  }
  return JOB_OPACITY.waiting - place * JOB_OPACITY.fade;
}

function drawLanes(random: () => number): ICoverShape[] {
  const lanes = Array.from({ length: JOBS_GRID.rows }, () => pickInteger(random, LANE_JOBS));
  const jobs = lanes.flatMap((jobCount, row) =>
    drawGrid(
      {
        ...JOBS_GRID,
        columns: jobCount,
        rows: 1,
        left: JOBS_GRID.left + (JOBS_GRID.columns - jobCount) * JOBS_GRID.stepX,
        top: JOBS_GRID.top + row * JOBS_GRID.stepY,
      },
      (column) => toJobOpacity(jobCount - 1 - column),
    ),
  );
  const workers = drawGrid(WORKERS_GRID, (_, row) => {
    if (row === BUSY_WORKER) {
      return WORKER_OPACITY.busy;
    }
    return WORKER_OPACITY.idle;
  });
  return [...jobs, ...workers];
}

function drawEntry(random: () => number, row: number): ICoverShape[] {
  const amount = pickNumber(random, LEDGER_AMOUNT);
  const amounts = [amount, amount * LEDGER_MIRROR];
  const opacities = [LEDGER_OPACITY.entry, LEDGER_OPACITY.mirror];
  if (random() > LEDGER_MIRROR) {
    amounts.reverse();
    opacities.reverse();
  }
  const [debit = 0, credit = 0] = amounts;
  const [debitOpacity = 0, creditOpacity = 0] = opacities;
  const bar = { y: LEDGER.top + row * LEDGER.stepY, height: LEDGER.height, radius: LEDGER.radius };
  return [
    { ...bar, x: LEDGER_EDGES.debit - debit, width: debit, opacity: debitOpacity },
    { ...bar, x: LEDGER_EDGES.credit, width: credit, opacity: creditOpacity },
  ];
}

function drawLedger(random: () => number): ICoverShape[] {
  const entries = Array.from({ length: LEDGER.rows }, (_, row) => drawEntry(random, row));
  return [...LEDGER_FRAME, ...entries.flat()];
}

function drawPath(grids: ICoverGrid[], active: number, toRest: () => number): ICoverShape[] {
  return grids.flatMap((grid) =>
    drawGrid(grid, (column) => {
      if (column === active) {
        return TREE_OPACITY.active;
      }
      return toRest();
    }),
  );
}

function drawTree(random: () => number): ICoverShape[] {
  const branch = pickInteger(random, { min: 0, span: TREE_BRANCHES });
  const leaf = branch * TREE_LEAVES + pickInteger(random, { min: 0, span: TREE_LEAVES });
  return [
    ...TREE_FRAME,
    ...drawPath(TREE_BRANCH_GRIDS, branch, () => TREE_OPACITY.branch),
    ...drawPath(TREE_LEAF_GRIDS, leaf, () => pickNumber(random, TREE_LEAF_OPACITY)),
  ];
}

function drawSpines(random: () => number): ICoverShape[] {
  const { count, left, stepX, width, bottom, radius } = SPINES;
  return Array.from({ length: count }, (_, book) => {
    const height = pickNumber(random, SPINE_HEIGHT);
    const opacity = pickNumber(random, SPINE_OPACITY);
    return { x: left + book * stepX, y: bottom - height, width, height, radius, opacity };
  });
}

export function drawCover(motif: EMotif, seed: string): ICoverShape[] {
  const random = createRandom(seed);
  switch (motif) {
    case EMotif.COLUMNS:
      return drawColumns(random);
    case EMotif.TREE:
      return drawTree(random);
    case EMotif.SLOTS:
      return drawSlots(random);
    case EMotif.LOG:
      return drawLog(random);
    case EMotif.LANES:
      return drawLanes(random);
    case EMotif.LEDGER:
      return drawLedger(random);
    default:
      return drawSpines(random);
  }
}
