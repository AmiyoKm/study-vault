export const cardKeys = {
  lists: ["cards", "list"],
  list: (page: number) => ["cards", "list", page],
  due: ["cards", "due"],
} as const;
