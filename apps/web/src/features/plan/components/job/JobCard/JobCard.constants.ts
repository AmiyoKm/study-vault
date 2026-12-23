import { JOB_STATUS } from "@/api/jobs/jobs.constants.ts";

export const JOB_STATUS_OPTIONS = [
  { value: JOB_STATUS.FOUND, label: "Found" },
  { value: JOB_STATUS.APPLIED, label: "Applied" },
  { value: JOB_STATUS.REPLIED, label: "Replied" },
  { value: JOB_STATUS.INTERVIEW, label: "Interview" },
  { value: JOB_STATUS.CLOSED, label: "Closed" },
];
