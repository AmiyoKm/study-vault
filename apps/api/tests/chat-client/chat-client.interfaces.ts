export interface IChatClientEnv {
  VAULT: Fetcher;
}

export interface IChatFrame {
  type: string;
  id: string;
  body: string;
  done: boolean;
  error?: boolean;
}
