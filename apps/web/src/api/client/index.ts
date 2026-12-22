import { treaty } from "@elysia/eden";

import type { TApp } from "@study-vault/api";

import { CLIENT_CONFIG } from "@/api/client/client.constants.ts";

export const { api } = treaty<TApp>(globalThis.location.origin, CLIENT_CONFIG);
