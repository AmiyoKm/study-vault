import { expect, test } from "bun:test";

import { toVideoSearch } from "@/features/library/containers/video/VideosContainer/VideosContainer.helpers.ts";

test("keeps the search text and the page", () => {
  expect(toVideoSearch({ q: " acks ", page: 2, topic: "Kafka" })).toEqual({ q: "acks", page: 2 });
});

test("drops empty text and a page that is not valid", () => {
  expect(toVideoSearch({ q: "  ", page: 0 })).toEqual({ q: undefined, page: undefined });
});
