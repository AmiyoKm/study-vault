import type { EJobStatus } from "#api/modules/plan/domain/job/job.enums";
import type { IPlanPageRequest } from "#api/modules/plan/domain/plan/plan.interfaces";

export interface IJobCreate {
  url: string;
  company: string;
  role: string;
  place: string;
  salary: string | null;
  reason: string;
}

export interface IJob extends IJobCreate {
  id: number;
  status: EJobStatus;
  appliedDay: string | null;
}

export interface IJobListRequest extends IPlanPageRequest {
  status?: EJobStatus | undefined;
}

export interface IJobPage extends IPlanPageRequest {
  jobs: IJob[];
  total: number;
}

export interface IJobChange {
  status: EJobStatus;
  today: string;
  followUpDay: string;
}

export interface IJobLinks {
  isOpen: (url: string) => Promise<boolean>;
}

export interface IJobRepository {
  saveAll: (jobs: IJobCreate[]) => Promise<void>;
  hasAll: (urls: string[]) => Promise<boolean>;
  findPage: (request: IJobListRequest) => Promise<IJobPage>;
  change: (id: number, change: IJobChange) => Promise<boolean>;
}
