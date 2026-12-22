import { drizzle } from "drizzle-orm/d1";

import { bindings } from "#api/shared/bindings/bindings.client";

export const db = drizzle(bindings.DB);
