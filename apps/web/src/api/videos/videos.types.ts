import type { api } from "@/api/client/index.ts";

export type TVideo = NonNullable<
  Awaited<ReturnType<typeof api.videos.get>>["data"]
>["videos"][number];

export type TItemVideo = NonNullable<
  Awaited<ReturnType<ReturnType<typeof api.items>["videos"]["get"]>>["data"]
>["videos"][number];

export type TVideoSubtitleCue = NonNullable<
  Awaited<ReturnType<ReturnType<typeof api.videos>["subtitles"]["get"]>>["data"]
>["cues"][number];
