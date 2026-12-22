export interface IUiMessage {
  id: string;
  role: string;
  parts: { type: string; text: string }[];
}

export interface IWebRequest {
  authorization: string | null;
  body: unknown;
}

export interface IQuestionInput {
  slug?: string;
  text?: string;
  messages?: IUiMessage[];
  model?: string;
  anchor?: string;
  selection?: string;
}

export interface IAnswer {
  messages: IUiMessage[];
  stream: string;
  failed: boolean;
}
