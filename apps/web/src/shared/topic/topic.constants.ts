import { EMotif, ETone } from "@/shared/topic/topic.enums.ts";
import type { ITopicStyle } from "@/shared/topic/topic.interfaces.ts";

export const TOPIC_STYLES: ReadonlyMap<string, ITopicStyle> = new Map([
  ["clickhouse", { tone: ETone.YELLOW, motif: EMotif.COLUMNS }],
  ["postgresql", { tone: ETone.BLUE, motif: EMotif.TREE }],
  ["redis", { tone: ETone.RED, motif: EMotif.SLOTS }],
  ["kafka", { tone: ETone.ORCHID, motif: EMotif.LOG }],
  ["queues", { tone: ETone.TEAL, motif: EMotif.LANES }],
  ["fintech", { tone: ETone.GREEN, motif: EMotif.LEDGER }],
]);

export const TONES = Object.values(ETone);
