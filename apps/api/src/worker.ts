import { Elysia } from "elysia";
import { CloudflareAdapter } from "elysia/adapter/cloudflare-worker";

import { createApp } from "#api/app";
import { accessConfig } from "#api/shared/access/access.client";
import { EAccessMessages } from "#api/shared/access/access.enums";
import { hasValidAccessToken } from "#api/shared/access/access.helpers";
import { EHttpStatus } from "#api/shared/http/http.enums";
import { isApiPath } from "#api/shared/routes/routes.helpers";

const app = new Elysia({ name: "worker", adapter: CloudflareAdapter }).use(createApp()).compile();

export default {
  async fetch(request: Request, env: Cloudflare.Env) {
    if (!(IS_LOCAL || (await hasValidAccessToken(request, accessConfig)))) {
      return Response.json({ message: EAccessMessages.DENIED }, { status: EHttpStatus.FORBIDDEN });
    }
    if (!isApiPath(new URL(request.url).pathname)) {
      return env.ASSETS.fetch(request);
    }
    return app.fetch(request);
  },
} satisfies ExportedHandler<Cloudflare.Env>;
