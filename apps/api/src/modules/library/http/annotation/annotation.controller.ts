import { Elysia } from "elysia";

import { createAnnotation } from "#api/modules/library/application/annotation/create-annotation.use-case";
import { deleteAnnotation } from "#api/modules/library/application/annotation/delete-annotation.use-case";
import { listAnnotations } from "#api/modules/library/application/annotation/list-annotations.use-case";
import { updateAnnotation } from "#api/modules/library/application/annotation/update-annotation.use-case";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import {
  annotationCreateBody,
  annotationListQuery,
  annotationPageResponse,
  annotationParams,
  annotationResponse,
  annotationUpdateBody,
} from "#api/modules/library/http/annotation/annotation.model";
import { itemParams } from "#api/modules/library/http/item/item.model";
import { noContent } from "#api/shared/http/http.helpers";
import { errorBody } from "#api/shared/http/http.model";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createAnnotationController(library: Pick<ILibrary, "annotations">) {
  const list = listAnnotations(library);
  const create = createAnnotation(library);
  const update = updateAnnotation(library);
  const remove = deleteAnnotation(library);

  return new Elysia({ name: "library.annotation" })
    .get(ROUTES.ANNOTATIONS, ({ query }) => list(query), {
      query: annotationListQuery,
      response: { 200: annotationPageResponse, 422: errorBody, 500: errorBody },
    })
    .post(
      ROUTES.ITEM_ANNOTATIONS,
      ({ params, body }) =>
        create(params.slug, {
          kind: body.kind,
          anchor: body.anchor ?? "",
          videoName: body.videoName ?? null,
          timestampSeconds: body.timestampSeconds ?? null,
          quote: body.quote ?? "",
          note: body.note ?? "",
        }),
      {
        params: itemParams,
        body: annotationCreateBody,
        response: { 200: annotationResponse, 404: errorBody, 422: errorBody, 500: errorBody },
      },
    )
    .patch(ROUTES.ANNOTATION, ({ params, body }) => update(params.id, body), {
      params: annotationParams,
      body: annotationUpdateBody,
      response: { 200: annotationResponse, 404: errorBody, 422: errorBody, 500: errorBody },
    })
    .delete(
      ROUTES.ANNOTATION,
      async ({ params }) => {
        await remove(params.id);
        return noContent();
      },
      {
        params: annotationParams,
        response: { 404: errorBody, 422: errorBody, 500: errorBody },
      },
    );
}
