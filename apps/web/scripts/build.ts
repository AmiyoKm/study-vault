import { build } from "bun";

import { rm } from "node:fs/promises";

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

for (const { path, size } of outputs) {
  console.info(`${path} ${size} bytes`);
}
