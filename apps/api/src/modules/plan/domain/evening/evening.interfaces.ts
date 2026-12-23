export interface IEvening {
  sendAt: number;
  isSent: boolean;
}

export interface IEveningRepository {
  open: (day: string, startsAt: number) => Promise<IEvening>;
  claim: (day: string, now: number) => Promise<boolean>;
  release: (day: string, now: number) => Promise<void>;
  finish: (day: string, now: number, taskIds: number[]) => Promise<void>;
}
