export enum EHttpStatus {
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  NOT_FOUND = 404,
  REQUEST_TIMEOUT = 408,
  CONFLICT = 409,
  TOO_MANY_REQUESTS = 429,
  INTERNAL = 500,
}

export enum EHttpMessages {
  REQUEST_FAILED = "Request failed",
  SESSION_EXPIRED = "Session expired. Sign in again to save your changes.",
}
