import type { api } from "@/api/client/index.ts";

export type TItemListPage = NonNullable<Awaited<ReturnType<typeof api.items.get>>["data"]>;

export type TItem = TItemListPage["items"][number];

export type TItemDetail = NonNullable<
  Awaited<ReturnType<ReturnType<typeof api.items>["get"]>>["data"]
>;

export type TItemMatch = TItem["matches"][number];

export type TItemFacets = NonNullable<Awaited<ReturnType<typeof api.facets.get>>["data"]>;

export type TItemProgressUpdate = Parameters<ReturnType<typeof api.items>["progress"]["put"]>[0] & {
  slug: string;
};

export type TItemComplete = Pick<TItemDetail, "slug" | "isCompleted">;
