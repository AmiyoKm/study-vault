import type { ECardGrade } from "#api/modules/library/domain/card/card.enums";
import type { TCardUpdateResult } from "#api/modules/library/domain/card/card.types";
import type { TTopicIcon } from "#api/modules/library/domain/topic/topic.types";

export interface ICard {
  id: number;
  topic: string;
  icon: TTopicIcon | null;
  itemSlug: string | null;
  itemTitle: string | null;
  prompt: string;
  answer: string;
  trapDaysLeft: number;
}

export interface ICardText {
  prompt: string;
  answer: string;
}

export interface ICardCreate extends ICardText {
  topic: string;
}

export interface ICardQueue {
  cards: ICard[];
  total: number;
}

export interface ICardPageRequest {
  page: number;
  pageSize: number;
}

export interface ICardListRequest extends ICardPageRequest {
  isTrap?: boolean | undefined;
}

export interface ICardPage extends ICardPageRequest {
  cards: ICard[];
  total: number;
}

export interface ICardAnswer {
  isSure: boolean;
  isCorrect: boolean;
}

export interface ICardMemory {
  stability: number;
  difficulty: number;
}

export interface ICardSchedule extends ICardMemory {
  dueDay: number;
  reviewedDay: number | null;
  trapDaysLeft: number;
}

export interface ICardReviewRecord extends ICardSchedule {
  isMastered: boolean;
}

export interface ICardReview {
  memory: ICardMemory;
  elapsedDays: number;
  grade: ECardGrade;
}

export interface ICardReviewResult {
  memory: ICardMemory;
  intervalDays: number;
}

export interface ICardScheduler {
  review: (review: ICardReview) => ICardReviewResult;
}

export interface ICardRepository {
  findPage: (request: ICardListRequest) => Promise<ICardPage>;
  findDue: (day: number) => Promise<ICardQueue>;
  findSchedule: (id: number) => Promise<ICardSchedule | null>;
  saveReview: (id: number, day: number, record: ICardReviewRecord) => Promise<boolean>;
  create: (input: ICardCreate) => Promise<ICard | null>;
  replaceAll: (itemId: number, texts: ICardText[]) => Promise<void>;
  update: (id: number, input: ICardText) => Promise<TCardUpdateResult>;
  remove: (id: number) => Promise<boolean>;
}
