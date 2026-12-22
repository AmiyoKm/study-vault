function describeError(error: unknown) {
  if (!(error instanceof Error)) {
    return { message: String(error) };
  }
  return { message: error.message, stack: error.stack };
}

export function logError(path: string, error: unknown): void {
  console.error(JSON.stringify({ level: "error", path, ...describeError(error) }));
}
