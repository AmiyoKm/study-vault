import type { EBlockKind } from "#api/modules/plan/domain/block/block.enums";

export interface IBlockInput {
  day: string;
  title: string;
  kind: EBlockKind;
  minutes: number;
  slug: string;
}

export interface IJobInput {
  url: string;
  company: string;
  role: string;
  place: string;
  salary: string | null;
  reason: string;
}
