import { jobs } from "#api/modules/plan/infrastructure/job/job.schema";
import { EHttpStatus } from "#api/shared/http/http.enums";

export const LINK_TIMEOUT_MS = 5000;
export const CLOSED_LINK_STATUSES = [EHttpStatus.NOT_FOUND, EHttpStatus.GONE];
export const CLOSED_LINK_PARAM = "error";
export const HOME_PATH = "/";
export const TRAILING_SLASHES = /\/+$/u;

export const jobColumns = {
  id: jobs.id,
  url: jobs.url,
  company: jobs.company,
  role: jobs.role,
  place: jobs.place,
  salary: jobs.salary,
  reason: jobs.reason,
  status: jobs.status,
  appliedDay: jobs.appliedDay,
};
