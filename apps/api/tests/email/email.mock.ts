import { WorkerEntrypoint } from "cloudflare:workers";

import type { IEmailMockEnv } from "#api-tests/email/email.interfaces";

export default class EmailMock extends WorkerEntrypoint<IEmailMockEnv> {
  async send(email: unknown): Promise<{ messageId: string }> {
    const response = await fetch(this.env.EMAIL_ORIGIN, {
      method: "POST",
      body: JSON.stringify(email),
    });
    if (!response.ok) {
      throw new Error("The email service is down");
    }
    return { messageId: "1" };
  }
}
