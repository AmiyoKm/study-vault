import type { IHttpFailure } from "@/shared/http/http.interfaces.ts";

export interface IEdenResult<TData> {
  data: TData | null;
  error: IHttpFailure | null;
  status: number;
}
