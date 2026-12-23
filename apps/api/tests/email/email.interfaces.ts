export interface IEmail {
  to: string;
  from: string;
  subject: string;
  text: string;
}

export interface IEmailMockEnv {
  EMAIL_ORIGIN: string;
}

export interface IEmailHold {
  received: PromiseWithResolvers<void>;
  released: PromiseWithResolvers<void>;
}
