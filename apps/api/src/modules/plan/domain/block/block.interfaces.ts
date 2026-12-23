import type { EBlockKind, EBlockStatus } from "#api/modules/plan/domain/block/block.enums";
import type { TBlockChange } from "#api/modules/plan/domain/block/block.types";

export interface IBlockCreate {
  day: string;
  title: string;
  kind: EBlockKind;
  minutes: number;
  slug: string;
}

export interface IBlock extends IBlockCreate {
  id: number;
  status: EBlockStatus;
}

export interface IWeek {
  weekStart: string;
  today: string;
  blocks: IBlock[];
  doneCount: number;
  doneMinutes: number;
  plannedMinutes: number;
  laterDays: string[];
}

export interface IBlockRepository {
  findWeek: (weekStart: string) => Promise<IBlock[]>;
  replaceWeek: (weekStart: string, blocks: IBlockCreate[]) => Promise<boolean>;
  findById: (id: number) => Promise<IBlock | null>;
  change: (id: number, change: TBlockChange) => Promise<boolean>;
}

export interface ILessonLibrary {
  ensureExists: (slug: string) => Promise<void>;
}
