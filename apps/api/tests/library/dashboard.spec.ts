import { beforeEach, describe, expect, test } from "bun:test";

import {
  answerCard,
  client,
  createCard,
  insertItems,
  resetLibrary,
  saveChapterCards,
  setDaysSinceReview,
  setDaysSinceVisit,
  uploadChapter,
} from "#api-tests/library/library.fixtures";

const { api } = client;

async function getDashboard() {
  const { data } = await api.dashboard.get();
  if (!data) {
    throw new Error("No dashboard");
  }
  return data;
}

function slugsOf(items: { slug: string }[]) {
  return items.map((item) => item.slug);
}

async function getMasteredCardCount() {
  const { topics } = await getDashboard();
  return topics[0]?.masteredCardCount;
}

describe("GET /api/dashboard", () => {
  beforeEach(resetLibrary);

  test("is empty when the library is empty", async () => {
    expect(await getDashboard()).toEqual({
      recentItems: [],
      nextItems: [],
      reviewItems: [],
      newItems: [],
      startedVideos: [],
      topics: [],
      videoCount: 0,
      watchedVideoCount: 0,
      dueCardCount: 0,
    });
  });

  test("lists the opened chapters, last opened first", async () => {
    await insertItems(3);
    await setDaysSinceVisit("chapter-1", 1);
    await setDaysSinceVisit("chapter-3", 2);

    const { recentItems } = await getDashboard();

    expect(slugsOf(recentItems)).toEqual(["chapter-1", "chapter-3"]);
  });

  test("suggests the chapters that follow the last opened chapter, then the earlier ones", async () => {
    await insertItems(4);
    await setDaysSinceVisit("chapter-2", 1);

    const { nextItems } = await getDashboard();

    expect(slugsOf(nextItems)).toEqual(["chapter-3", "chapter-4", "chapter-1"]);
  });

  test("suggests a review of the chapters not opened for a week, oldest first", async () => {
    await insertItems(3);
    await setDaysSinceVisit("chapter-1", 8);
    await setDaysSinceVisit("chapter-2", 6);
    await setDaysSinceVisit("chapter-3", 30);

    const { reviewItems } = await getDashboard();

    expect(slugsOf(reviewItems)).toEqual(["chapter-3", "chapter-1"]);
  });

  test("lists the newest chapters", async () => {
    await insertItems(5);

    const { newItems } = await getDashboard();

    expect(slugsOf(newItems)).toEqual(["chapter-5", "chapter-4", "chapter-3", "chapter-2"]);
  });

  test("lists the started videos and counts the watched videos", async () => {
    await uploadChapter();
    await api
      .videos({ name: "queues-ch1.mp4" })
      .progress.put({ resumeSeconds: 95, durationSeconds: 100 });
    await api
      .videos({ name: "queues-ch2.mp4" })
      .progress.put({ resumeSeconds: 30, durationSeconds: 100 });

    const { startedVideos, videoCount, watchedVideoCount } = await getDashboard();

    expect(startedVideos).toEqual([
      {
        fileName: "queues-ch2.mp4",
        title: "Retries",
        itemSlug: "queues",
        itemTitle: "Queues",
        itemTopic: "Queues",
        resumeSeconds: 30,
        durationSeconds: 100,
        isWatched: false,
      },
    ]);
    expect({ videoCount, watchedVideoCount }).toEqual({ videoCount: 2, watchedVideoCount: 1 });
  });

  test("counts the cards that are due", async () => {
    await createCard("Q1");
    await answerCard(await createCard("Q2"), true, true);

    expect((await getDashboard()).dueCardCount).toBe(1);
  });

  test("counts a card as mastered only while its last answer is right and sure", async () => {
    const id = await createCard("Q1");

    expect(await getMasteredCardCount()).toBe(0);
    await answerCard(id, true, true);
    expect(await getMasteredCardCount()).toBe(1);
    await setDaysSinceReview(id, 14);
    await answerCard(id, false, true);
    expect(await getMasteredCardCount()).toBe(0);
    await setDaysSinceReview(id, 14);
    await answerCard(id, true, false);
    expect(await getMasteredCardCount()).toBe(0);
  });

  test("adds the chapter cards and the loose cards of a topic, with or without chapters", async () => {
    await insertItems(2);
    await saveChapterCards("chapter-1", { Q1: "A", Q2: "A" });
    await saveChapterCards("chapter-2", { Q1: "A" });
    await answerCard(await createCard("loose"), true, true);
    await createCard("Q1", "Algorithms");

    const { topics } = await getDashboard();

    expect(topics).toMatchObject([
      { topic: "Algorithms", icon: null, itemCount: 0, cardCount: 1, masteredCardCount: 0 },
      { topic: "SQL", icon: null, itemCount: 2, cardCount: 4, masteredCardCount: 1 },
    ]);
  });

  test("lists each topic with its icon, opened chapters, and completed chapters", async () => {
    await insertItems(3);
    await uploadChapter();
    await api.items({ slug: "chapter-1" }).progress.put({ lastAnchor: "sec-1", readPercent: 95 });
    await setDaysSinceVisit("chapter-2", 0);
    await api.items({ slug: "chapter-2" }).progress.put({ lastAnchor: "sec-2", readPercent: 50 });
    await api.items({ slug: "queues" }).patch({ isCompleted: true });
    await api.topics.patch({ name: "SQL", icon: "database" });

    const { topics, recentItems } = await getDashboard();

    expect(topics).toEqual([
      {
        topic: "Queues",
        icon: null,
        itemCount: 1,
        openedItemCount: 1,
        completedItemCount: 1,
        cardCount: 0,
        masteredCardCount: 0,
      },
      {
        topic: "SQL",
        icon: "database",
        itemCount: 3,
        openedItemCount: 2,
        completedItemCount: 1,
        cardCount: 0,
        masteredCardCount: 0,
      },
    ]);
    expect(recentItems.map((entry) => entry.slug)).toContain("chapter-1");
    expect(recentItems.find((entry) => entry.slug === "chapter-1")).toMatchObject({
      lastAnchor: "sec-1",
      readPercent: 95,
      isCompleted: true,
    });
  });
});
