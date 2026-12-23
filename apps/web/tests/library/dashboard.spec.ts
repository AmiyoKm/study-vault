import { expect, test } from "bun:test";

import type { TDashboardItem } from "@/api/dashboard/dashboard.types.ts";
import { findNewItems } from "@/features/library/containers/dashboard/DashboardContainer/DashboardContainer.helpers.ts";

function toItem(slug: string): TDashboardItem {
  return {
    slug,
    title: slug,
    topic: "Kafka",
    createdAt: 1,
    lastOpenedAt: null,
    lastAnchor: "",
    readPercent: 0,
    isCompleted: false,
  };
}

test("the new list has only chapters that are not opened and not in the next list", () => {
  const dashboard = {
    recentItems: [],
    nextItems: [toItem("day-05")],
    reviewItems: [],
    newItems: [toItem("day-05"), toItem("day-06"), { ...toItem("day-07"), lastOpenedAt: 5 }],
    startedVideos: [],
    topics: [],
    videoCount: 0,
    watchedVideoCount: 0,
    dueCardCount: 0,
  };

  expect(findNewItems(dashboard)).toEqual([toItem("day-06")]);
});
