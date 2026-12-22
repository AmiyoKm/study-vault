import { Elysia } from "elysia";

import { deleteItem } from "#api/modules/library/application/item/delete-item.use-case";
import { getItem } from "#api/modules/library/application/item/get-item.use-case";
import { listItems } from "#api/modules/library/application/item/list-items.use-case";
import { saveItem } from "#api/modules/library/application/item/save-item.use-case";
import { saveItemProgress } from "#api/modules/library/application/item/save-item-progress.use-case";
import { saveVisit } from "#api/modules/library/application/item/save-visit.use-case";
import { updateItem } from "#api/modules/library/application/item/update-item.use-case";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import {
  itemChangesBody,
  itemFacetsResponse,
  itemListQuery,
  itemListResponse,
  itemParams,
  itemProgressBody,
  itemResponse,
  itemUploadBody,
} from "#api/modules/library/http/item/item.model";
import { noContent } from "#api/shared/http/http.helpers";
import { errorBody } from "#api/shared/http/http.model";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createItemController(library: ILibrary) {
  return new Elysia({ name: "library.item" })
    .get(ROUTES.ITEMS, ({ query }) => listItems(library, query), {
      query: itemListQuery,
      response: { 200: itemListResponse, 422: errorBody, 500: errorBody },
    })
    .post(ROUTES.ITEMS, ({ body }) => saveItem(library, body), {
      body: itemUploadBody,
      response: { 200: itemResponse, 409: errorBody, 422: errorBody, 500: errorBody },
    })
    .get(ROUTES.ITEM, ({ params }) => getItem(library, params.slug), {
      params: itemParams,
      response: { 200: itemResponse, 404: errorBody, 422: errorBody, 500: errorBody },
    })
    .patch(ROUTES.ITEM, ({ params, body }) => updateItem(library, params.slug, body), {
      params: itemParams,
      body: itemChangesBody,
      response: { 200: itemResponse, 404: errorBody, 422: errorBody, 500: errorBody },
    })
    .delete(
      ROUTES.ITEM,
      async ({ params }) => {
        await deleteItem(library, params.slug);
        return noContent();
      },
      {
        params: itemParams,
        response: { 404: errorBody, 422: errorBody, 500: errorBody },
      },
    )
    .put(
      ROUTES.ITEM_VISIT,
      async ({ params }) => {
        await saveVisit(library, params.slug);
        return noContent();
      },
      {
        params: itemParams,
        response: { 404: errorBody, 422: errorBody, 500: errorBody },
      },
    )
    .put(
      ROUTES.ITEM_PROGRESS,
      async ({ params, body }) => {
        await saveItemProgress(library, params.slug, body);
        return noContent();
      },
      {
        params: itemParams,
        body: itemProgressBody,
        response: { 404: errorBody, 422: errorBody, 500: errorBody },
      },
    )
    .get(ROUTES.FACETS, () => library.items.findFacets(), {
      response: { 200: itemFacetsResponse, 500: errorBody },
    });
}
