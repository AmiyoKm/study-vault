import { FSRS6_DEFAULT_WEIGHTS, FSRS6Model } from "ts-fsrs/models/fsrs-6";

import { CARD_RETENTION } from "#api/modules/library/domain/card/card.constants";
import { clampInterval } from "#api/modules/library/domain/card/card.helpers";
import type { ICardScheduler } from "#api/modules/library/domain/card/card.interfaces";
import { CARD_RATINGS } from "#api/modules/library/infrastructure/card/card.constants";

const model = FSRS6Model.create({
  config: { weights: [...FSRS6_DEFAULT_WEIGHTS], enableShortTerm: false, numRelearningSteps: 0 },
});

export const cardScheduler: ICardScheduler = {
  review: ({ memory, elapsedDays, grade }) => {
    const next = model.step({ memoryState: memory, elapsedDays, rating: CARD_RATINGS[grade] });
    return { memory: next, intervalDays: clampInterval(model.nextInterval(next, CARD_RETENTION)) };
  },
};
