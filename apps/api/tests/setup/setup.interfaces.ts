export interface IScheduledWorker {
  scheduled: (event: { scheduledTime: Date; cron: string }) => Promise<void>;
}
