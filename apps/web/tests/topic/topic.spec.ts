import { describe, expect, test } from "bun:test";

import { TOPIC_GLYPHS } from "@/components/topic/TopicIcon/TopicIcon.constants.ts";
import { toDefaultIcon } from "@/components/topic/TopicIcon/TopicIcon.helpers.ts";
import { drawCover } from "@/shared/cover/cover.helpers.ts";
import { EMotif, ETone } from "@/shared/topic/topic.enums.ts";
import { toTopicStyle } from "@/shared/topic/topic.helpers.ts";

const MOTIFS = Object.values(EMotif);
const SEEDS = ["day-05", "day-06", "day-07-ch1.mp4", "ø", ""];
const COVERS = MOTIFS.flatMap((motif) => SEEDS.map((seed) => ({ motif, seed })));

describe("toTopicStyle", () => {
  test("ignores the letter case of a known topic", () => {
    expect(toTopicStyle("KAFKA")).toEqual({ tone: ETone.ORCHID, motif: EMotif.LOG });
  });

  test.each(["Go", "constructor", "", "日本語"])(
    "gives the unknown topic %p a stable style",
    (topic) => {
      const style = toTopicStyle(topic);

      expect(Object.values(ETone)).toContain(style.tone);
      expect(style.motif).toBe(EMotif.SPINES);
      expect(toTopicStyle(topic)).toEqual(style);
    },
  );
});

describe("toDefaultIcon", () => {
  test.each([
    ["PostgreSQL", "postgresql"],
    ["Docker", "docker"],
    ["Fintech", "landmark"],
    ["Poetry", "book"],
  ] as const)("gives %p the icon %p", (topic, icon) => {
    expect(toDefaultIcon(topic)).toBe(icon);
    expect(TOPIC_GLYPHS[icon]).toBeDefined();
  });
});

describe("drawCover", () => {
  test.each(COVERS)("draws $motif for $seed inside the frame", ({ motif, seed }) => {
    const shapes = drawCover(motif, seed);

    expect(shapes.length).toBeGreaterThan(0);
    for (const { x, y, width, height, opacity } of shapes) {
      expect(Math.min(x, y, width, height, opacity)).toBeGreaterThan(0);
      expect(x + width).toBeLessThanOrEqual(160);
      expect(y + height).toBeLessThanOrEqual(100);
      expect(opacity).toBeLessThanOrEqual(1);
    }
  });

  test.each(MOTIFS)("draws %p the same way for the same seed only", (motif) => {
    expect(drawCover(motif, "day-05")).toEqual(drawCover(motif, "day-05"));
    expect(drawCover(motif, "day-05")).not.toEqual(drawCover(motif, "day-06"));
  });
});
