import type { INumberRange } from "@/shared/url-params/url-params.interfaces.ts";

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
