import type { api } from "@/api/client/index.ts";

export type TVideo = NonNullable<
  Awaited<ReturnType<typeof api.videos.get>>["data"]
>["videos"][number];
