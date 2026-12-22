import { EHttpStatus } from "#api/shared/http/http.enums";

function describeError(error: unknown) {
  if (!(error instanceof Error)) {
    return { message: String(error) };
  }
  return { message: error.message, stack: error.stack };
}

export function noContent(): Response {
  return new Response(null, { status: EHttpStatus.NO_CONTENT });
}

export function logError(path: string, error: unknown): void {
  console.error(JSON.stringify({ level: "error", path, ...describeError(error) }));
}
