export interface IFileBucket {
  put: (key: string, value: string | ReadableStream) => Promise<unknown>;
  get: (key: string, options?: R2GetOptions) => Promise<R2Object | R2ObjectBody | null>;
  head: (key: string) => Promise<R2Object | null>;
  delete: (keys: string | string[]) => Promise<void>;
}
