import { createRemoteJWKSet } from "jose";

import type { IAccessConfig } from "#api/shared/access/access.interfaces";
import { bindings } from "#api/shared/bindings/bindings.client";
import { ROUTES } from "#api/shared/routes/routes.constants";

export const accessConfig: IAccessConfig = {
  teamDomain: bindings.ACCESS_TEAM_DOMAIN,
  audience: bindings.ACCESS_AUD,
  getKey: createRemoteJWKSet(new URL(ROUTES.ACCESS_CERTS, bindings.ACCESS_TEAM_DOMAIN)),
};
