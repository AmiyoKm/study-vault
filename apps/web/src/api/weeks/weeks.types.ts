import type { api } from "@/api/client/index.ts";

export type TWeek = NonNullable<Awaited<ReturnType<typeof api.weeks.current.get>>["data"]>;

export type TBlock = TWeek["blocks"][number];

export type TBlockChange = Parameters<ReturnType<typeof api.blocks>["patch"]>[0];
