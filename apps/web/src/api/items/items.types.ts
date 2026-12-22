import type { api } from "@/api/client/index.ts";

export type TItem = NonNullable<Awaited<ReturnType<typeof api.items.get>>["data"]>["items"][number];
