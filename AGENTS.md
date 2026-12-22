# Study vault rules

Read `docs/handoff.md` for the current state and `docs/plan.md` for the product and the design.

## Commands

| Command                 | Use                                                       |
| ----------------------- | --------------------------------------------------------- |
| `bun install`           | Install dependencies and the Git hooks                    |
| `bun run dev`           | Start the API on port 8787 and the web app on port 4173   |
| `bun run check`         | Run every lint, type check, test and the web build        |
| `bun run format`        | Fix the format and the safe lint errors                   |
| `bun run deploy`        | Build the web app, migrate D1 and deploy the Worker       |
| `bun test ./tests/<x>`  | Run one test folder, from `apps/api` or `apps/web`        |

Use Bun for packages, scripts, tests and the web bundle. Do not add pnpm, npm, Vite, Vitest or Hono.

## Code layout

`apps/api` is an ElysiaJS app in one Cloudflare Worker. Each module is a vertical slice with four layers:

```
apps/api/src/modules/<module>/
  domain/<group>/          rules, no external library
  application/<group>/     one use case in each <verb-noun>.use-case.ts
  infrastructure/<group>/  D1, R2, Durable Object and web clients
  http/<group>/            controllers and models
  <module>.module.ts       connects the layers
```

`apps/web` is a React app. Each feature has the same groups in two layers:

```
apps/web/src/features/<feature>/
  components/<group>/<Name>/   show data, no requests
  containers/<group>/<Name>/   call hooks from src/api
apps/web/src/api/<domain>/     queries, mutations and keys
```

- Put a file in the group of its subject. A group holds eight entries at most.
- A container group needs a component group with the same name.
- The web app gets the API types from Eden. Do not write a second copy of a request or response type.

## Rules and their tools

A tool enforces each rule. Do not turn off a rule or add an ignore comment. If a review finds a new kind of fault, add a lint rule for it and prove the rule with a wrong example.

| Tool                        | What it enforces                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------- |
| `biome.json`                | Style, types, complexity, accessibility, banned globals and imports                    |
| `tooling/biome-plugins`     | Elysia route shape, bounded input, no raw fetch, design tokens, shadcn controls        |
| `.ls-lint.yml`              | File names and folders                                                                |
| `scripts/lint-slices.ts`    | Slice groups, group size and vague folder names                                       |
| `scripts/lint-comments.ts`  | No comments, except `TODO` and tool directives                                        |
| `.fallowrc.json`            | Import boundaries between slices and layers, dead code and duplicates                 |
| `lefthook.yml`              | Lint before a commit, `bun run check` before a push, commit message format            |

Commit messages use the scopes `api`, `web`, `deps`, `repo` and `tooling`. The subject is in lower case.

## Facts that cost time

- `ctx.access` is empty in a Worker with static assets. The Worker thus verifies the `Cf-Access-Jwt-Assertion` header itself, in `worker.ts`.
- The Worker refuses each request when `ACCESS_AUD` or the team domain is empty. Only the build-time value `IS_LOCAL` skips the check, and only `wrangler dev` sets it to `true`.
- The Workers Free plan gives 10 ms of CPU time and 50 D1 queries for each request.
- D1 accepts 100 parameters in one query. Send a list as one JSON value and read it with `json_each`.
- `db.run(sql)` with parameters fails in `db.batch`. Use the Drizzle query builder there.
- The local R2 simulator returns 206 for a range after the end of a file. R2 returns error 10039, and the Worker answers 416.
- `gpt-oss-120b` can call a tool even when the request forbids it. The last step thus sends the results as text with no tool calls in the messages.
- Search uses the Porter stemmer. "rebalancing" does not find "rebalance".
- The Ardia browser sets `prefers-color-scheme: dark` in each frame. `ChapterFrame.helpers.ts` corrects the chapter theme.
- Restart the web dev server after you add an export to `apps/api/package.json`.

## Before you use a library

Read its current documentation with Context7. The versions here are newer than most training data.

## Secrets

`apps/api/.dev.vars` holds the local secrets. Git ignores it. Never print, log or commit a secret. Send a production secret with `wrangler secret put`.
