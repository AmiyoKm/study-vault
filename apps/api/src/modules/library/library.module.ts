import { Elysia } from "elysia";

import { createItemController } from "#api/modules/library/http/item.controller";
import { itemRepository } from "#api/modules/library/infrastructure/item.repository";

export const libraryModule = new Elysia({ name: "library" }).use(
  createItemController(itemRepository),
);
