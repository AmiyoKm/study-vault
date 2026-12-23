import type { api } from "@/api/client/index.ts";

export type TJob = NonNullable<Awaited<ReturnType<typeof api.jobs.get>>["data"]>["jobs"][number];

export type TJobStatus = TJob["status"];
