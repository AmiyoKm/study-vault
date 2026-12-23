# Handoff

Read this file first in a new session. Then read `AGENTS.md` (rules) and `docs/plan.md` (product and design). Update this file after each finished item.

## Goal

The app is a private online library for one user at `learn.amiyokumar.xyz`. It holds HTML chapters and MP4 videos, with labels, search and Ask AI.

## Decisions that must not change without the owner

- Bun is the package manager, workspace tool, runtime, test runner and web bundler.
- The API is ElysiaJS with `CloudflareAdapter`. The web app gets its types through Eden.
- The code uses vertical slices with DDD layers and one group folder for each subject.
- Lint tools enforce every rule. Do not turn off a rule.
- The theme is the community shadcn preset `cosmic-night` from tweakcn (`https://tweakcn.com/r/themes/cosmic-night.json`).
- Items have no study day.
- Cloudflare Access protects every route. The Worker also verifies the Access token.
- Page copy is minimal.
- The app stays on the Workers Free plan. Do not select a paid plan. R2 and Zero Trust ask for a payment method, and only the owner can add it.

## External setup

| Item                               | State                                                                        |
| ---------------------------------- | ---------------------------------------------------------------------------- |
| Cloudflare login (`wrangler`)      | Done                                                                         |
| Zero Trust team domain             | `amiyo.cloudflareaccess.com`                                                 |
| Google Cloud project               | `study-vault-361470`, no billing account                                     |
| Google OAuth client                | Done. The consent screen is in "Testing" with the owner as the one test user |
| Google login method in Cloudflare  | Done, tested                                                                 |
| Tavily key in `apps/api/.dev.vars` | Done                                                                         |
| Access application, policy, token  | Done. The application has the name `Study Vault`                             |
| R2                                 | Active since 2026-12-22. The bucket `study-vault` exists                     |
| Zero Trust plan                    | Active since 2026-12-22                                                      |
| D1 `study-vault`                   | Done. The migrations are applied                                             |
| Secrets, domain                    | Done                                                                         |
| GitHub repository                  | Done. `AmiyoKm/study-vault` is public, so never commit a secret or a chapter |

Browser setup uses `ardia browse ... --profile Service`. Never print a secret.

## Work state

- [x] Workspace, lint rules and Git hooks
- [x] Upload, library, search, videos, dashboard, topics and Ask AI
- [x] Code review and local QA, round 1
- [x] Fixes from review and QA, rounds 1 to 3
- [x] Second opinion on the fixes from a different model
- [x] Design check, with its fixes
- [x] Production deploy
- [x] 12 chapters and 44 videos in production
- [x] Production checks: login, range requests, CPU time, Ask AI
- [x] Tier 1 Feature 1: chapter reading progress, auto-resume, complete toggle, progress bar, and outline (QA, 3-pass review, and fixes done)
- [x] Tier 1 Feature 2: chapter highlights, notes, video bookmarks (`b` shortcut), `/notes` search page, and library FTS5 integration (QA, adversarial review, and fixes done)
- [x] Tier 1 Feature 3: synced video transcript panel, persisted playback speed (`0.75x`–`2x`), A–B loop, cue filter, cue bookmark/Ask AI, and `J`/`K`/`L`/`[`/`]` shortcuts (QA and checks done)
- [x] Daily review: `/review`, `/cards` and the dashboard button
- [x] Trap list: a wrong and sure card returns until it is right on 3 days
- [x] Cards with each chapter: `PUT /api/items/:slug/cards`
- [x] Mastery by topic: the score on each topic tile of the dashboard
- [x] Weekly plan and job tasks: `/plan`, `/jobs`, the evening cron, email and notifications. QA, the 3-pass review and QA of the fixes are done. Deployed on 2026-12-23
- [x] `plan-week` and `short-lesson` skills in `career-os`, tested against the local app
- [x] Sunday schedule of the agent: 10:00 Dhaka time, first run on 2026-12-27
- [ ] Production setup of the weekly plan (next section)

## Production setup of the weekly plan

Steps 3, 4, 5 and 8 are complete since 2026-12-23. Steps 1, 2 and 6 need the owner. Step 7 is open.

1. In the Cloudflare dashboard, add `amiyokumar.xyz` as a sending domain of Email Service. Then add the address of the owner as a destination address, and confirm it from the email that arrives. The Free plan sends only to confirmed addresses.
2. Sign in to the personal Google account for the calendar. The steps are in "Setup" of the `plan-week` skill.
3. In `apps/api`, make the key for notifications. The command sends the key directly to Cloudflare, so no terminal shows it. If the key is not correct, the app writes an error to the log and sends no notifications. The emails continue.

   ```bash
   bun -e 'const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]); console.log(JSON.stringify(await crypto.subtle.exportKey("jwk", k.privateKey)))' | bunx wrangler secret put VAPID_PRIVATE_KEY
   ```

4. Run `wrangler secret put ALERT_RECIPIENT` with the address of the owner.
5. Save a D1 bookmark with `wrangler d1 time-travel info study-vault`. Then run `bun run deploy`. It applies migration 0011.
6. On the Plan page, turn on notifications on the computer and on the phone.
7. On the first evening, look at the cron runs in the Worker logs. Each run must use less than 10 ms of CPU time.
8. Make the Sunday schedule: a new session in `career-os` with the prompt "Plan my week".

To test the cron on this computer, start the API with `--test-scheduled` and request `/cdn-cgi/handler/scheduled?cron=*/5+14-17+*+*+MON-SAT&time=<milliseconds>`.

## Known problem

`bun run dev` stops in `apps/api`, because wrangler 4.176.2 refuses the remote AI binding under Bun. Until a fix, start the API in `apps/api` with this command:

```sh
node node_modules/wrangler/bin/wrangler.js dev --define IS_LOCAL:true
```

## Deploy steps

All steps are complete since 2026-12-22. The app is live at `learn.amiyokumar.xyz`. For a code change, do only step 5. Use the steps again only for a new Cloudflare account.

The service token has the name `study-vault-upload`. Its values are in `~/.config/study-vault/access-token.json` (mode 600). Never print them.

1. Create the R2 bucket: `bunx wrangler r2 bucket create study-vault --location apac`.
2. In the dashboard, open Access controls. Create one service token. Store it in a file with mode 600.
3. Create a self-hosted application for `learn.amiyokumar.xyz`. Add an Allow policy for the email of the owner and a separate Service Auth policy for the token. Allow only the Google login method. Set the cookie to HTTP Only and SameSite Lax.
4. Copy the AUD tag (the audience ID in each Access token) of the application to `ACCESS_AUD` in `apps/api/wrangler.jsonc`.
5. Run `bun run deploy`.
6. Set the Tavily secret from `apps/api/.dev.vars` with `wrangler secret put`.
7. Request each route with no login. Access must refuse each request.
8. Upload the 11 chapters and 39 videos with the service token.
9. Do these checks:
   - A video seeks to a later time.
   - A range past the end of a video gets status 416.
   - Cloudflare accepts the upload of the largest chapter. See "CPU time" below.
   - Ask AI answers and cites a source.

## CPU time

The Workers Free plan gives 10 ms of CPU time for each request. In production, a chapter upload used 15 ms to 92 ms. Cloudflare accepted all 23 test uploads. The code did not change for this reason.

If an upload fails with error 1102, upload the chapter again. If the error continues, move the HTML work to a Durable Object, as `docs/plan.md` describes.
