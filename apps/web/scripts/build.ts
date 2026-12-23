import { build } from "bun";

import { cp, rm } from "node:fs/promises";

import tailwind from "bun-plugin-tailwind";

const root = `${import.meta.dir}/..`;
const outdir = `${root}/dist`;

await rm(outdir, { recursive: true, force: true });

const { outputs } = await build({
  entrypoints: [`${root}/index.html`],
  outdir,
  publicPath: "/",
  minify: true,
  sourcemap: "linked",
  reactCompiler: true,
  env: "disable",
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  plugins: [tailwind],
});

await build({ entrypoints: [`${root}/worker/push.ts`], outdir, minify: true });
await cp(`${root}/public`, outdir, { recursive: true });

for (const { path, size } of outputs) {
  console.info(`${path} ${size} bytes`);
}
