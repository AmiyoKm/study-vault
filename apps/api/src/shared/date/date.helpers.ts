export function readIsoTime(): string {
  return new Date().toISOString();
}

export function readTime(): number {
  return Date.now();
}
