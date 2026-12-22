export function withCurrentOption(options: string[], value: string): string[] {
  if (value === "" || options.includes(value)) {
    return options;
  }
  return [value, ...options];
}
