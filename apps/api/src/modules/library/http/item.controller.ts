import { Elysia } from "elysia";

import { listItems } from "#api/modules/library/application/list-items.use-case";
import type { IItemRepository } from "#api/modules/library/domain/item.interfaces";
import { itemListQuery, itemListResponse } from "#api/modules/library/http/item.model";
import { errorBody } from "#api/shared/http/http.model";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createItemController(repository: IItemRepository) {
  return new Elysia({ name: "library.item" }).get(
    ROUTES.ITEMS,
    ({ query }) => listItems(repository, query),
    {
      query: itemListQuery,
      response: { 200: itemListResponse, 422: errorBody, 500: errorBody },
    },
  );
}
