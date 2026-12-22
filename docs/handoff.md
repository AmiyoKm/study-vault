# Handoff

Read this file first in a new session. Then read `CLAUDE.md` (rules) and `docs/plan.md` (product and steps). Update this file after each finished item.

## Goal

A private online library for one user at `learn.amiyokumar.xyz`. It holds HTML chapters and MP4 videos, with labels, search and Ask AI.

## Decisions that must not change without the owner

- Bun is the package manager, workspace tool, runtime, test runner and web bundler. Do not use pnpm, npm, Vite or Vitest.
- The API is ElysiaJS with `CloudflareAdapter` on Cloudflare Workers. The web gets its types from the API through Eden. Hono and a separate contracts package are not used.
- The API uses vertical slices with DDD layers: `domain`, `application`, `infrastructure`, `http`.
- Biome, Grit plugins, ls-lint, the comment linter, fallow and TypeScript enforce every rule. Do not turn off a rule.
- The theme is the community shadcn preset `vercel` from tweakcn (`https://tweakcn.com/r/themes/vercel.json`), with Geist fonts and lucide icons.
- Cloudflare Access protects every route. The Worker also verifies the Access token. It refuses all requests when the Access settings are empty.
- Page copy is minimal. No hero, taglines or helper text.
- Do not commit, push, create the GitHub repo or deploy until the owner asks.

## External setup

| Item                                      | State                                       |
| ----------------------------------------- | ------------------------------------------- |
| Cloudflare login (`wrangler`)             | Done                                        |
| Zero Trust team domain                    | `amiyo.cloudflareaccess.com`                |
| Google Cloud project                      | `study-vault-361470`, no billing account    |
| Google consent screen and OAuth client    | In progress                                 |
| Google login method in Cloudflare         | Not started                                 |
| Access application, policy, service token | Not started, needed before the first deploy |
| Tavily key in `apps/api/.dev.vars`        | Not started, needed only for Ask AI         |

Browser setup uses `ardia browse ... --profile Service`. Never print a secret.

## Work state

- [ ] Workspace moved from pnpm to Bun
- [ ] Lint configuration written and proven with deliberate violations
- [ ] Step 1 API, web, migration and tests
- [ ] Light, dark, phone and desktop screenshots checked
