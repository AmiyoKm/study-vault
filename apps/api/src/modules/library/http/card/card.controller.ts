import { Elysia } from "elysia";

import { answerCard } from "#api/modules/library/application/card/answer-card.use-case";
import { createCard } from "#api/modules/library/application/card/create-card.use-case";
import { deleteCard } from "#api/modules/library/application/card/delete-card.use-case";
import { saveChapterCards } from "#api/modules/library/application/card/save-chapter-cards.use-case";
import { updateCard } from "#api/modules/library/application/card/update-card.use-case";
import { toStudyDay } from "#api/modules/library/domain/card/card.helpers";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import {
  cardAnswerBody,
  cardCreateBody,
  cardListQuery,
  cardPageResponse,
  cardParams,
  cardQueueResponse,
  cardResponse,
  cardUpdateBody,
  chapterCardsBody,
} from "#api/modules/library/http/card/card.model";
import { itemParams } from "#api/modules/library/http/item/item.model";
import { readTime } from "#api/shared/date/date.helpers";
import { noContent } from "#api/shared/http/http.helpers";
import { errorBody } from "#api/shared/http/http.model";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createCardController(library: Pick<ILibrary, "cards" | "items" | "scheduler">) {
  const answer = answerCard(library);
  const create = createCard(library);
  const saveForChapter = saveChapterCards(library);
  const update = updateCard(library);
  const remove = deleteCard(library);

  return new Elysia({ name: "library.card" })
    .get(ROUTES.CARDS, ({ query }) => library.cards.findPage(query), {
      query: cardListQuery,
      response: { 200: cardPageResponse, 422: errorBody, 500: errorBody },
    })
    .get(ROUTES.CARDS_DUE, () => library.cards.findDue(toStudyDay(readTime())), {
      response: { 200: cardQueueResponse, 500: errorBody },
    })
    .post(ROUTES.CARDS, ({ body }) => create(body), {
      body: cardCreateBody,
      response: { 200: cardResponse, 409: errorBody, 422: errorBody, 500: errorBody },
    })
    .put(
      ROUTES.ITEM_CARDS,
      async ({ params, body }) => {
        await saveForChapter(params.slug, body.cards);
        return noContent();
      },
      {
        params: itemParams,
        body: chapterCardsBody,
        response: { 404: errorBody, 409: errorBody, 422: errorBody, 500: errorBody },
      },
    )
    .put(
      ROUTES.CARD_ANSWER,
      async ({ params, body }) => {
        await answer(params.id, toStudyDay(readTime()), body);
        return noContent();
      },
      {
        params: cardParams,
        body: cardAnswerBody,
        response: { 404: errorBody, 409: errorBody, 422: errorBody, 500: errorBody },
      },
    )
    .patch(ROUTES.CARD, ({ params, body }) => update(params.id, body), {
      params: cardParams,
      body: cardUpdateBody,
      response: {
        200: cardResponse,
        404: errorBody,
        409: errorBody,
        422: errorBody,
        500: errorBody,
      },
    })
    .delete(
      ROUTES.CARD,
      async ({ params }) => {
        await remove(params.id);
        return noContent();
      },
      { params: cardParams, response: { 404: errorBody, 422: errorBody, 500: errorBody } },
    );
}
