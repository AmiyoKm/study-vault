export interface IAlert {
  title: string;
  summary: string;
  text: string;
}

export interface IAlertChannel {
  send: (alert: IAlert) => Promise<boolean>;
}
