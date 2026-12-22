import { WorkerEntrypoint } from "cloudflare:workers";

import type { IModelMockEnv } from "#api-tests/model/model.interfaces";

export default class ModelMock extends WorkerEntrypoint<IModelMockEnv> {
  async run(model: string, input: unknown): Promise<Response> {
    const response = await fetch(this.env.MODEL_ORIGIN, {
      method: "POST",
      body: JSON.stringify({ model, input }),
    });
    if (!response.ok) {
      throw new Error(await response.text());
    }
    return response;
  }
}
