import { beforeEach, describe, expect, test } from "bun:test";

import { client, resetLibrary, uploadChapter } from "#api-tests/library/library.fixtures";
import { TEST_ORIGIN } from "#api-tests/setup/setup.constants";
import { createToken, fetchWorker } from "#api-tests/setup/setup.fixtures";

const { api } = client;

async function getTopics() {
  return (await api.facets.get()).data?.topics;
}

describe("PATCH /api/topics", () => {
  beforeEach(resetLibrary);

  test("changes the icon of one topic, more than once", async () => {
    await uploadChapter({ topic: "Icons" });
    await uploadChapter({ name: "other.html", body: "", topic: "Other" });

    expect((await api.topics.patch({ name: "Icons", icon: "layers" })).status).toBe(204);
    expect((await api.topics.patch({ name: "Icons", icon: "redis" })).status).toBe(204);

    expect(await getTopics()).toEqual([
      { name: "Icons", icon: "redis" },
      { name: "Other", icon: null },
    ]);
  });

  test("lists a topic with an icon one time", async () => {
    await uploadChapter({ topic: "Shared" });
    await uploadChapter({ name: "other.html", body: "", topic: "Shared" });

    await api.topics.patch({ name: "Shared", icon: "code" });

    expect(await getTopics()).toEqual([{ name: "Shared", icon: "code" }]);
  });

  test("accepts a topic name with a slash, a space and other letters", async () => {
    const name = "CI/CD & 100% é";
    await uploadChapter({ topic: name });

    const { status } = await api.topics.patch({ name, icon: "git" });

    expect(status).toBe(204);
    expect(await getTopics()).toEqual([{ name, icon: "git" }]);
  });

  test("returns 404 for a topic that no chapter uses", async () => {
    const { status, error } = await api.topics.patch({ name: "Unknown", icon: "book" });

    expect({ status, message: error?.value.message }).toEqual({
      status: 404,
      message: "Topic not found",
    });
  });

  test("rejects an unknown icon", async () => {
    await uploadChapter({ topic: "Unchanged" });

    const response = await fetchWorker(`${TEST_ORIGIN}/api/topics`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        "Cf-Access-Jwt-Assertion": await createToken(),
      },
      body: JSON.stringify({ name: "Unchanged", icon: "unicorn" }),
    });

    expect(response.status).toBe(422);
    expect(await getTopics()).toEqual([{ name: "Unchanged", icon: null }]);
  });
});
