export enum ETaskKind {
  APPLY = "apply",
  MESSAGE = "message",
  FOLLOW_UP = "follow_up",
}

export enum ETaskStatus {
  QUEUED = "queued",
  SENT = "sent",
  DONE = "done",
  SKIPPED = "skipped",
}

export enum ETaskAnswer {
  DONE = "done",
  LATER = "later",
  SKIPPED = "skipped",
}
