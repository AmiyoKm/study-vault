import { describe, expect, mock, spyOn, test } from "bun:test";

import { deleteItem } from "#api/modules/library/application/item/delete-item.use-case";
import { saveItem } from "#api/modules/library/application/item/save-item.use-case";

const ITEM = {
  id: 1,
  slug: "queues",
  title: "Queues",
  topic: "Queues",
  isSaved: false,
  lastAnchor: "",
  readPercent: 0,
  isCompleted: false,
  labels: [],
};

function fail(): Promise<never> {
  return Promise.reject(new Error("offline"));
}

describe("saveItem", () => {
  test("keeps the old videos when the new version is not saved", async () => {
    const removeVideos = mock(() => Promise.resolve());

    const save = saveItem(
      {
        items: { findBySlug: () => Promise.resolve(ITEM), save: fail },
        videos: {
          findNames: () => Promise.resolve(["queues-ch1.mp4"]),
          isUsedElsewhere: () => Promise.resolve(false),
        },
        files: { putChapter: () => Promise.resolve(), removeVideos },
        parser: { parse: () => Promise.resolve({ html: "<p>Text</p>", sections: [], videos: [] }) },
      },
      { html: new File(["<p>Text</p>"], "queues.html"), title: "Queues", topic: "Queues" },
    );

    await expect(save).rejects.toThrow("offline");
    expect(removeVideos).not.toHaveBeenCalled();
  });

  test("returns the saved item when an old video is not removed", async () => {
    const logged = spyOn(console, "error").mockImplementation(() => undefined);

    const item = await saveItem(
      {
        items: { findBySlug: () => Promise.resolve(ITEM), save: () => Promise.resolve() },
        videos: {
          findNames: () => Promise.resolve(["queues-ch1.mp4"]),
          isUsedElsewhere: () => Promise.resolve(false),
        },
        files: { putChapter: () => Promise.resolve(), removeVideos: fail },
        parser: { parse: () => Promise.resolve({ html: "<p>Text</p>", sections: [], videos: [] }) },
      },
      { html: new File(["<p>Text</p>"], "queues.html"), title: "Queues", topic: "Queues" },
    );

    expect(item).toEqual(ITEM);
    expect(logged).toHaveBeenCalledTimes(1);
    logged.mockRestore();
  });
});

describe("deleteItem", () => {
  test("keeps the item when its chat is not deleted, so a second try is possible", async () => {
    const remove = mock(() => Promise.resolve());

    const deletion = deleteItem(
      {
        items: { findBySlug: () => Promise.resolve(ITEM), remove },
        videos: { findNames: () => Promise.resolve([]) },
        files: { removeChapter: () => Promise.resolve(), removeVideos: () => Promise.resolve() },
        onItemDeleted: fail,
      },
      "queues",
    );

    await expect(deletion).rejects.toThrow("offline");
    expect(remove).not.toHaveBeenCalled();
  });
});
