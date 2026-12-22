import type { IEdenResult } from "@/api/client/client.interfaces.ts";
import { ApiError } from "@/shared/http/http.helpers.ts";

export async function ensureOk<TData>(request: Promise<IEdenResult<TData>>): Promise<TData> {
  const { data, error, status } = await request;
  if (error) {
    throw new ApiError(error);
  }
  if (data === null) {
    throw new ApiError({ status, value: null });
  }
  return data;
}

export async function ensureDone(request: Promise<IEdenResult<unknown>>): Promise<void> {
  const { error } = await request;
  if (error) {
    throw new ApiError(error);
  }
}
