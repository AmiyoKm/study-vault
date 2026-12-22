import { PAGE_MAX } from "@/shared/url-params/url-params.constants.ts";
import type { INumberRange, IPageSearch } from "@/shared/url-params/url-params.interfaces.ts";

export function readText(value: unknown, maxLength: number): string | undefined {
  if (typeof value === "object" || value === undefined) {
    return undefined;
  }
  return String(value).trim().slice(0, maxLength) || undefined;
}

export function readInteger(value: unknown, { min, max }: INumberRange): number | undefined {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
    return undefined;
  }
  return value;
}

export function toPageSearch(search: Record<string, unknown>): IPageSearch {
  return { page: readInteger(search["page"], { min: 1, max: PAGE_MAX }) };
}

export function decodeText(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
