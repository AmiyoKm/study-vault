export enum EPlanErrors {
  BLOCK_NOT_FOUND = "Block not found",
  BLOCK_CLOSED = "This block has a result",
  WEEK_HAS_RESULTS = "This week has a result",
  INVALID_WEEK = "A week starts on Monday",
  INVALID_DAY = "Use a day from Monday to Saturday of this week",
  DUPLICATE_DAY = "A day has more than one block",
  WEEK_TOO_LONG = "The plan is longer than 5 hours",
  JOB_NOT_FOUND = "Job not found",
  TASK_NOT_FOUND = "Task not found",
  TASK_NOT_OPEN = "This task is not open",
}
