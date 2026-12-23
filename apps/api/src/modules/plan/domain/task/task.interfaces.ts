import type { IJob } from "#api/modules/plan/domain/job/job.interfaces";
import type { IPlanPageRequest } from "#api/modules/plan/domain/plan/plan.interfaces";
import type { ETaskKind, ETaskStatus } from "#api/modules/plan/domain/task/task.enums";
import type { TTaskCreate } from "#api/modules/plan/domain/task/task.types";

export interface IApplyTaskCreate {
  kind: ETaskKind.APPLY;
  jobUrl: string;
}

export interface IMessageTaskCreate {
  kind: ETaskKind.MESSAGE;
  jobUrl?: string | undefined;
  personName: string;
  personRole: string;
  personUrl: string;
  reason: string;
  draft: string;
}

export interface ITask {
  id: number;
  kind: ETaskKind;
  status: ETaskStatus;
  dueDay: string;
  personName: string | null;
  personRole: string | null;
  personUrl: string | null;
  reason: string | null;
  draft: string | null;
  job: IJob | null;
}

export interface ITaskListRequest extends IPlanPageRequest {
  status?: ETaskStatus | undefined;
}

export interface ITaskPage extends IPlanPageRequest {
  tasks: ITask[];
  total: number;
}

export interface ITaskRepository {
  addAll: (tasks: TTaskCreate[], today: string) => Promise<void>;
  findPage: (request: ITaskListRequest) => Promise<ITaskPage>;
  findFollowUps: (today: string, limit: number) => Promise<ITask[]>;
  findNext: (today: string, limit: number) => Promise<ITask[]>;
  findStep: (id: number) => Promise<number | null>;
  finish: (id: number, today: string, followUpDay: string | null) => Promise<boolean>;
  postpone: (id: number, dueDay: string) => Promise<boolean>;
  skip: (id: number) => Promise<boolean>;
}
