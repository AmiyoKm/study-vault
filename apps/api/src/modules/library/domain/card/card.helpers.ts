import {
  CARD_INTERVAL_MAX,
  CARD_INTERVAL_MIN,
  CARD_TRAP_DAYS,
  DAY_MS,
  HOUR_MS,
  STUDY_DAY_START_HOUR,
  STUDY_DAY_UTC_OFFSET_HOURS,
} from "#api/modules/library/domain/card/card.constants";
import { ECardGrade } from "#api/modules/library/domain/card/card.enums";
import type { ICardAnswer, ICardText } from "#api/modules/library/domain/card/card.interfaces";

export function toStudyDay(now: number): number {
  return Math.floor((now + (STUDY_DAY_UTC_OFFSET_HOURS - STUDY_DAY_START_HOUR) * HOUR_MS) / DAY_MS);
}

export function toGrade({ isSure, isCorrect }: ICardAnswer): ECardGrade {
  if (!isCorrect) {
    return ECardGrade.AGAIN;
  }
  if (!isSure) {
    return ECardGrade.HARD;
  }
  return ECardGrade.GOOD;
}

export function countTrapDays(daysLeft: number, { isSure, isCorrect }: ICardAnswer): number {
  if (isCorrect) {
    return Math.max(daysLeft - 1, 0);
  }
  if (isSure) {
    return CARD_TRAP_DAYS;
  }
  return daysLeft;
}

export function toDueDay(today: number, intervalDays: number, trapDaysLeft: number): number {
  if (trapDaysLeft > 0) {
    return today + CARD_INTERVAL_MIN;
  }
  return today + intervalDays;
}

export function clampInterval(days: number): number {
  return Math.min(Math.max(Math.round(days), CARD_INTERVAL_MIN), CARD_INTERVAL_MAX);
}

export function trimCardText({ prompt, answer }: ICardText): ICardText {
  return { prompt: prompt.trim(), answer: answer.trim() };
}
