import type { api } from "@/api/client/index.ts";
import type { TASK_ANSWER } from "@/api/tasks/tasks.constants.ts";

export type TTask = NonNullable<Awaited<ReturnType<typeof api.tasks.get>>["data"]>["tasks"][number];

export type TTaskAnswer = (typeof TASK_ANSWER)[keyof typeof TASK_ANSWER];
