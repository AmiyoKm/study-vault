import type { api } from "@/api/client/index.ts";

export type TCardQueue = NonNullable<Awaited<ReturnType<typeof api.cards.due.get>>["data"]>;

export type TCard = TCardQueue["cards"][number];

export type TCardText = Parameters<ReturnType<typeof api.cards>["patch"]>[0];

export type TCardUpdate = Pick<TCard, "id"> & TCardText;

export type TCardAnswer = Pick<TCard, "id"> &
  Parameters<ReturnType<typeof api.cards>["answer"]["put"]>[0];
