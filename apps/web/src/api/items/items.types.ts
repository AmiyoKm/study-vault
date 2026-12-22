import type { api } from "@/api/client/index.ts";

export type TItem = NonNullable<Awaited<ReturnType<typeof api.items.get>>["data"]>["items"][number];

export type TItemMatch = TItem["matches"][number];

export type TItemFacets = NonNullable<Awaited<ReturnType<typeof api.facets.get>>["data"]>;
