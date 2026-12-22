import type { ReactNode } from "react";

export interface IQuery<TData> {
  data: TData | undefined;
  error: Error | null;
  isPending: boolean;
  isFetching: boolean;
  refetch: () => Promise<unknown>;
}

export interface IQueryStateProps<TData> {
  query: IQuery<TData>;
  errorTitle: string;
  children: (data: TData) => ReactNode;
}
