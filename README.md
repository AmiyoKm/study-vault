# Study vault

Study vault is a private web library for study chapters and their videos. One owner uses it at `learn.amiyokumar.xyz`, behind Cloudflare Access.

- `apps/api`: ElysiaJS API, access check and Ask AI in one Cloudflare Worker, with D1, R2 and a Durable Object for each chat.
- `apps/web`: React app, bundled with Bun. The Worker serves it.

## Start

1. Run `bun install`.
2. Copy `apps/api/.env.example` to `apps/api/.dev.vars` and add the Tavily key.
3. Run `bun run dev`, then open `http://localhost:4173`.

Ask AI calls Workers AI, also in development. For this, log in with `bunx wrangler login`.

## Check and deploy

Run `bun run check` before you push. Run `bun run deploy` to publish.

The rules for code are in [AGENTS.md](AGENTS.md). The product and the design are in [docs/plan.md](docs/plan.md).
