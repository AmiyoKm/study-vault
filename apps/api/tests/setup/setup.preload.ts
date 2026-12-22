import { afterAll, mock } from "bun:test";

import { getPlatformProxy } from "wrangler";

const platform = await getPlatformProxy<Cloudflare.Env>({
  configPath: `${import.meta.dir}/../../wrangler.jsonc`,
  remoteBindings: false,
  persist: { path: `${import.meta.dir}/../../.wrangler/test-state/v3` },
});

mock.module("cloudflare:workers", () => ({ env: platform.env }));

afterAll(async () => {
  await platform.dispose();
});
