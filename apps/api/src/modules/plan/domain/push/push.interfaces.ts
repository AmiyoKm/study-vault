export interface IPushSubscription {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

export interface IPushRepository {
  save: (subscription: IPushSubscription) => Promise<void>;
  findAll: () => Promise<IPushSubscription[]>;
  remove: (endpoint: string) => Promise<void>;
}
