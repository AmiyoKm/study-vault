export enum EHttpStatus {
  NO_CONTENT = 204,
  PARTIAL_CONTENT = 206,
  NOT_MODIFIED = 304,
  BAD_REQUEST = 400,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  GONE = 410,
  RANGE_NOT_SATISFIABLE = 416,
  UNPROCESSABLE = 422,
  INTERNAL = 500,
}

export enum EHttpMessages {
  NOT_FOUND = "Not found",
  INVALID_REQUEST = "Invalid request",
  INTERNAL = "Internal error",
}
