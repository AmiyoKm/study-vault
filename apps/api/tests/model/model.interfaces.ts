export interface IModelReply {
  status?: number;
  body: string;
}

export interface IModelMessage {
  role: string;
  content: unknown;
}

export interface IModelCall {
  model: string;
  input: {
    messages: IModelMessage[];
    tools?: { function: { name: string } }[];
    [option: string]: unknown;
  };
}

export interface IModelMockEnv {
  MODEL_ORIGIN: string;
}
