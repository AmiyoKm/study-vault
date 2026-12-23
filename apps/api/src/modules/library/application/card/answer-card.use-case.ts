import { countTrapDays, toDueDay, toGrade } from "#api/modules/library/domain/card/card.helpers";
import type {
  ICardAnswer,
  ICardRepository,
  ICardScheduler,
} from "#api/modules/library/domain/card/card.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";

export function answerCard(dependencies: {
  cards: Pick<ICardRepository, "findSchedule" | "saveReview">;
  scheduler: ICardScheduler;
}) {
  return async (id: number, today: number, answer: ICardAnswer): Promise<void> => {
    const schedule = await dependencies.cards.findSchedule(id);
    if (!schedule) {
      throw new LibraryError(ELibraryErrors.CARD_NOT_FOUND);
    }
    const { memory, intervalDays } = dependencies.scheduler.review({
      memory: { stability: schedule.stability, difficulty: schedule.difficulty },
      elapsedDays: Math.max(today - (schedule.reviewedDay ?? today), 0),
      grade: toGrade(answer),
    });
    const trapDaysLeft = countTrapDays(schedule.trapDaysLeft, answer);
    const isSaved = await dependencies.cards.saveReview(id, today, {
      ...memory,
      reviewedDay: today,
      dueDay: toDueDay(today, intervalDays, trapDaysLeft),
      trapDaysLeft,
      isMastered: answer.isSure && answer.isCorrect,
    });
    if (!isSaved) {
      throw new LibraryError(ELibraryErrors.CARD_NOT_DUE);
    }
  };
}
