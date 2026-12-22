function cleanValue(raw: string, normalize?: (value: string) => string): string {
  if (normalize) {
    return normalize(raw);
  }
  return raw.trim();
}

export function mergeAutocompleteOptions(options: string[], selected: string[]): string[] {
  const seen = new Set(options.map((item) => item.toLowerCase()));
  const extra = selected.filter((item) => {
    const key = item.toLowerCase();
    if (!item || seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
  return [...options, ...extra];
}

export function filterAutocompleteOptions(options: string[], query: string): string[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return options;
  }
  return options.filter((item) => item.toLowerCase().includes(normalized));
}

export function resolveAddedValue(
  raw: string,
  options: string[],
  normalize?: (value: string) => string,
): string | null {
  const cleaned = cleanValue(raw, normalize);
  if (!cleaned) {
    return null;
  }
  const existing = options.find((item) => item.toLowerCase() === cleaned.toLowerCase());
  return existing ?? cleaned;
}

export function toggleMultiValue(current: string[], item: string, maxItems: number): string[] {
  if (current.includes(item)) {
    return current.filter((entry) => entry !== item);
  }
  if (current.length >= maxItems) {
    return current;
  }
  return current.concat(item);
}

export function toSelectedList(value: string | string[]): string[] {
  if (Array.isArray(value)) {
    return value;
  }
  if (!value) {
    return [];
  }
  return [value];
}
