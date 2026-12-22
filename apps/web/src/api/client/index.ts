import { treaty } from "@elysia/eden";

import type { TApp } from "@study-vault/api";

export const { api } = treaty<TApp>(globalThis.location.origin, { parseDate: false });
