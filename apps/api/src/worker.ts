import { routeAgentRequest } from "agents/routing";
import { Elysia } from "elysia";
import { CloudflareAdapter } from "elysia/adapter/cloudflare-worker";

import { createApp } from "#api/app";
import { sendEvening } from "#api/modules/plan/plan.module";
import { accessConfig } from "#api/shared/access/access.client";
import { EAccessMessages } from "#api/shared/access/access.enums";
import { hasValidAccessToken, isFromOtherSite } from "#api/shared/access/access.helpers";
import { EHttpStatus } from "#api/shared/http/http.enums";
import { ROUTES } from "#api/shared/routes/routes.constants";
import { isAppPath, isRouteUnder } from "#api/shared/routes/routes.helpers";

const app = new Elysia({ name: "worker", adapter: CloudflareAdapter }).use(createApp()).compile();

export { ChatAgent } from "#api/modules/chat/chat.module";

export default {
  async fetch(request: Request, env: Cloudflare.Env) {
    if (
      !IS_LOCAL &&
      (isFromOtherSite(request) || !(await hasValidAccessToken(request, accessConfig)))
    ) {
      return Response.json({ message: EAccessMessages.DENIED }, { status: EHttpStatus.FORBIDDEN });
    }
    const { pathname } = new URL(request.url);
    if (isRouteUnder(pathname, ROUTES.AGENTS)) {
      const response = await routeAgentRequest(request, env);
      return response ?? app.fetch(request);
    }
    if (!isAppPath(pathname)) {
      return env.ASSETS.fetch(request);
    }
    return app.fetch(request);
  },
  async scheduled({ scheduledTime }: ScheduledController) {
    await sendEvening(scheduledTime);
  },
} satisfies ExportedHandler<Cloudflare.Env>;
