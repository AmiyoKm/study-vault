# Study vault plan and design

Study vault is a private web app at `learn.amiyokumar.xyz`. It stores HTML study chapters and their videos. The owner can open, label, filter and search them from any device. An Ask AI panel answers questions about the open chapter. A Plan page holds the study blocks of the week and sends one job task each evening.

## Scope

Version 1 has one user. It does not include offline use, labs, exams or automatic sync from disk. Ask AI does not use a vector index. An item is one HTML chapter with its videos. It has no study day.

## Stack

- One Cloudflare Worker runs an ElysiaJS API and serves a React app. Bun bundles the web app.
- The web app gets its API types through Eden, the typed client of Elysia, so there is no separate contracts package.
- D1 stores items, videos, labels, topics, progress and the FTS5 search index. Drizzle writes the queries and the migrations.
- R2 stores HTML, video and subtitle files.
- One Durable Object for each item stores its chat history. It uses `AIChatAgent` from `@cloudflare/ai-chat`.
- Workers AI runs the models. Tavily runs web search.
- A cron trigger runs the evening job task. Cloudflare Email Service sends the emails, and Web Push sends the notifications.

## Access

Cloudflare Access protects the full hostname. It allows one Google account and one service token. A script uses the service token to upload.

The Worker also verifies the Access token on each request, before Elysia starts. It refuses all requests when the Access settings are empty. `workers_dev` and preview URLs are off, because they are public by default.

## Data

| Table                       | Content                                                                                                                                          |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `items`                     | `id`, `slug` (unique), `title`, `topic`, saved flag, reading anchor, read percent, completed flag, times of visit, creation and update           |
| `videos`                    | `id`, `item_id`, `file_name` (unique), `position`, `title`, resume time, duration and time of the last view                                      |
| `labels`                    | `id`, `name` (unique)                                                                                                                            |
| `item_labels`               | `item_id`, `label_id`                                                                                                                            |
| `topics`                    | `name`, `icon`                                                                                                                                   |
| `search` (FTS5)             | `item_id`, `video_id`, `anchor`, `start_seconds`, `heading`, `body`                                                                              |
| `annotations`               | `id`, `item_id`, `video_id`, `kind`, `anchor`, `timestamp_seconds`, `quote`, `note`, creation and update                                         |
| `annotations_search` (FTS5) | `annotation_id`, `item_id`, `quote`, `note` (keyed by `rowid = annotations.id`)                                                                  |
| `cards`                     | `id`, `item_id`, `topic`, `prompt`, `answer`, due day, day of the last review, memory values, trap days left, mastered flag, creation and update |
| `study_blocks`              | `id`, `day`, `title`, `kind`, `minutes`, `slug` of the lesson, `status`, creation and update                                                     |
| `jobs`                      | `id`, `url` (unique), `company`, `role`, `place`, `salary`, `reason`, `status`, `applied_day`, creation and update                               |
| `tasks`                     | `id`, `kind`, `status`, `step` of the follow-up, `due_day`, `job_id`, person name, role and link, `reason`, `draft`, creation and update         |
| `evenings`                  | `day`, the random time of the message, the time when the app sent it                                                                             |
| `push_subscriptions`        | `endpoint`, `p256dh`, `auth`, creation                                                                                                           |

The `search` table has one row for each `h2` or `h3` section and one row for each subtitle group of 10 to 30 seconds. A result thus opens a section or a video at the correct time.

R2 keys come from the server: `items/<slug>.html` and `media/<file name>`. The slug is the HTML file name without `.html`.

## API

| Route                               | Use                                                                                      |
| ----------------------------------- | ---------------------------------------------------------------------------------------- |
| `GET /api/items`                    | List items, with pages. Query: `page`, `pageSize`, `q`, `label`, `topic`, `isSaved`      |
| `POST /api/items`                   | Create an item from HTML, title, topic and labels. The same slug replaces the HTML       |
| `GET /api/items/:slug`              | Get one item                                                                             |
| `PATCH /api/items/:slug`            | Change the title, topic, labels, saved flag or completed flag                            |
| `DELETE /api/items/:slug`           | Delete the item, its files and its chat                                                  |
| `PUT /api/items/:slug/visit`        | Record that the owner opened the item                                                    |
| `PUT /api/items/:slug/progress`     | Save reading anchor and max percent. Crossing 90% marks the chapter complete             |
| `PUT /api/items/:slug/files/:name`  | Upload one MP4 or VTT file that the chapter uses                                         |
| `GET /api/annotations`              | List annotations, with pages. Query: `page`, `pageSize`, `itemSlug`, `kind`, `q`         |
| `POST /api/items/:slug/annotations` | Create a highlight or video bookmark for an item                                         |
| `PATCH /api/annotations/:id`        | Update the note text of an annotation                                                    |
| `DELETE /api/annotations/:id`       | Delete an annotation                                                                     |
| `GET /api/items/:slug/videos`       | List videos of an item with subtitle availability                                        |
| `GET /api/videos`                   | List videos, with pages. Query: `page`, `pageSize`, `q`                                  |
| `GET /api/videos/:name/subtitles`   | List ordered subtitle cues for one video                                                 |
| `PUT /api/videos/:name/progress`    | Save the resume time. At 90% the video counts as watched                                 |
| `GET /api/cards`                    | List cards, with pages. Query: `page`, `pageSize`, `isTrap`                              |
| `GET /api/cards/due`                | Get the next 10 due cards and the count of all due cards                                 |
| `POST /api/cards`                   | Create a card from a topic, a question and an answer                                     |
| `PUT /api/items/:slug/cards`        | Replace the cards of a chapter. A card with the same question keeps its schedule         |
| `PATCH /api/cards/:id`              | Change the question and the answer                                                       |
| `DELETE /api/cards/:id`             | Delete a card                                                                            |
| `PUT /api/cards/:id/answer`         | Record if the owner was sure and correct. This sets the next day of the card             |
| `GET /api/weeks/current`            | Get the blocks of the week, with the totals and the days that a block can move to        |
| `PUT /api/weeks/:weekStart`         | Replace the blocks of a week and send the plan. It refuses a week that has a result      |
| `PATCH /api/blocks/:id`             | Set the result of a block, or move it to a different day of the week                     |
| `GET /api/jobs`                     | List jobs, with pages. Query: `page`, `pageSize`, `status`                               |
| `PUT /api/jobs`                     | Add jobs. The same URL replaces the details and keeps the status                         |
| `PATCH /api/jobs/:id`               | Change the status of a job                                                               |
| `GET /api/tasks`                    | List tasks, with pages. Query: `page`, `pageSize`, `status`                              |
| `POST /api/tasks`                   | Add tasks to the queue. It ignores a job or a person that is already there               |
| `PATCH /api/tasks/:id`              | Set the result of a task that the app sent                                               |
| `GET /api/push-subscriptions/key`   | Get the public key for notifications                                                     |
| `POST /api/push-subscriptions`      | Save the browser that gets the notifications                                             |
| `GET /api/dashboard`                | Get the videos in progress, suggestions, topics, recent items and the count of due cards |
| `GET /api/facets`                   | List topics with their icons, and labels                                                 |
| `PATCH /api/topics`                 | Change the icon of a topic                                                               |
| `GET /c/:slug`                      | Serve the chapter HTML                                                                   |
| `GET /media/:name`                  | Serve a video from R2, with range and conditional requests                               |

Each video uploads in its own request. Cloudflare limits a request body to 100 MB on the Free plan, and the videos of one chapter can total 106 MB.

The API changes the chapter HTML one time, at upload:

- It adds missing heading ids.
- It changes links between chapters to app links.
- It opens external links in a new tab.
- It reserves the space of each video.

The read path thus does no HTML work.

## Transcripts

The chapters come from the `career-os` repository. The chapters for days 4 to 10 and ClickHouse basics have timed narration there. The load script makes one VTT file for each of these videos. The chapters for days 2 and 3 have no timed text, so search does not cover their speech.

## Daily review

- A chapter has its own cards. `career-os` writes them and uploads them with the page. Each card opens its chapter from the answer.
- A review session has 10 cards. It takes traps first, then late cards, then new cards. The session shows them in random order, so that the order gives no hint.
- The owner selects Sure or Not sure before the answer shows, and Wrong or Right after it.
- The FSRS-6 model of `ts-fsrs` gives the next day of the card. Wrong is the grade Again, right but not sure is Hard, and right and sure is Good.
- A card returns after 1 to 14 days, so that each card returns before the interviews.
- A wrong and sure answer makes the card a trap. A trap returns each day until the owner is right on 3 different days.
- Mastery is the share of the cards of a topic whose last answer was right and sure. A card with no answer is not mastered. Pages read do not change the score.
- A study day starts at 04:00 in Dhaka.
- The server refuses an answer for a card that is not due. A second tap thus changes nothing.

## Weekly plan and job tasks

A Claude agent runs on the computer of the owner each Sunday, with the `plan-week` skill of `career-os`. It reads the results, makes the lessons, finds jobs and people, and sends all of it through the API. The app then works alone for the week.

**Study blocks**

- A week has 1 to 5 blocks, one for each day, from Monday to Saturday. The total is 5 hours at most.
- Each block opens a chapter of the library. The API refuses a block whose chapter does not exist.
- The owner selects Done, Later or Skip. Later moves the block to a different day of the same week.
- On Sunday, the Plan page continues to show the week that ends on that day. It changes to the new week when the next plan arrives. The next plan can include blocks that the owner did not finish.

```mermaid
stateDiagram-v2
    state "Planned" as planned
    state "Later" as later
    state "Done" as done
    state "Skipped" as skipped
    [*] --> planned
    planned --> later: move to a different day
    later --> later: move again
    planned --> done
    later --> done
    planned --> skipped
    later --> skipped
    done --> planned: Undo
    skipped --> planned: Undo
```

**Evening task**

- The app sends one task on each evening from Monday to Saturday, at a random time from 20:00 to 23:50 in Dhaka. A cron trigger runs each 5 minutes until 23:55, so a failed send always gets a second try. The first run of the evening selects the random time and saves it.
- A task is one job to apply to, or one person to message with a draft. The owner sends it. The app never applies or writes to a person.
- Before it sends a task, the app opens the job link. If the job is closed, the app marks it Closed and takes the next task.
- The app makes a follow-up task 3 business days after an application or a message. When the owner finishes this follow-up, the app makes a second and last one for 4 business days later. A follow-up goes out with the task of that evening.
- A run reserves the evening for 4 minutes. If the email and the notification both fail, or if the run stops, a later cron run tries again.
- Email goes to one verified address. The address is a secret, because this repository is public.

```mermaid
stateDiagram-v2
    state "Queued" as queued
    state "Sent" as sent
    state "Done" as done
    state "Skipped" as skipped
    [*] --> queued
    queued --> sent: evening message
    sent --> done
    sent --> queued: Later, from the next day
    sent --> skipped
    queued --> skipped: job closed
    queued --> done: job applied
```

**Jobs**

- A job is Found, Applied, Replied, Interview or Closed. Done on an apply task sets Applied. The owner sets the others on the Jobs page.
- Replied, Interview and Closed stop the follow-ups of the job.
- The app holds the live status. The Sunday agent copies it to the company list of `career-os`.

## Ask AI

- The default model is `@cf/zai-org/glm-4.7-flash`. The picker also offers `@cf/openai/gpt-oss-120b`, which follows the tutor rules better.
- The model gets the text that the reader selects. With no selection, it gets the section in view. It also gets the current time.
- The tools are `search_library`, `read_item`, `web_search` (Tavily) and `web_fetch`. No tool can write data.
- `web_fetch` opens only a URL that `web_search` returned or that the owner wrote. A web page thus cannot make the model send chat text to a different site.
- One answer uses five steps at most. The last step has no tools, so the model must write an answer.
- The panel shows a link only if it points to a chapter or if a tool returned its URL. It shows other links as plain text. It shows no images, because an image address can carry chat text to a different site.
- The app stays on the Workers Free plan, so Workers AI stops at 10,000 neurons (its usage unit) each day. The panel then shows "Daily AI limit reached. Resets at 00:00 UTC."

The system prompt makes the model a tutor:

- It explains directly.
- It gives a hint before the answer of an exercise.
- It cites sources.
- It writes about 80% of its sentences in Simplified Technical English.

## Design

The app uses the community shadcn preset `cosmic-night` from tweakcn, with a violet accent and the Plus Jakarta Sans typeface. The owner found the earlier black and white preset too plain.

- A sidebar holds the pages and the topics. On a phone it is a sheet.
- The dashboard shows the video to continue, suggestions, progress and mastery for each topic, and recent items.
- Each topic has a color and an icon. The owner can change the icon from the sidebar.
- Chapters have no images, so the app draws a cover in SVG. The topic sets the motif and the slug sets the variation.
- A review shows one card at a time, in the color of its topic.
- The Plan page shows the week total, today's block, the week and the open job tasks. Jobs have their own page.
- The item page has one thin top bar. The chapter fills the rest of the page.
- On desktop, Ask AI is a side panel that the reader can resize. On a phone it is a full-screen sheet.
- A switcher offers light, dark and system themes. The chapter follows the app theme.
- Colors come only from tokens. There is no hero, tagline, helper text, glow or decorative effect.
- Each page has a loading, error and empty state. It works at 360 px width and with a keyboard.

## Done criteria

1. A private browser window cannot open any route.
2. A chapter opens on a phone and its videos seek.
3. A search for a spoken phrase opens the correct video at the correct time.
4. One answer cites a web source, and one answer points to a different chapter.
5. All 11 chapters and 39 videos open in production.

## Known limits

- One cron run also has 10 ms of CPU time. If a run stops, the next one continues, because the app saves the state of the evening.
- An iPhone gets notifications only after the owner adds the app to the home screen. The app did not get a test with an iPhone.
- Some job sites answer with status 200 for a closed job. The app cannot see that, so the owner can set the job to Closed.
- The Workers Free plan gives 10 ms of CPU time for each request. The upload of the largest chapter (77 KB) is the heaviest request. It uses more than 10 ms in production, but Cloudflare accepts it (see `docs/handoff.md`). If Cloudflare refuses uploads with error 1102, move the HTML work to a Durable Object, which has 30 seconds.
- If D1 fails after the HTML is stored, the chapter is newer than its search index. A second upload repairs this.
- Search uses the Porter stemmer. "rebalancing" does not find "rebalance".
