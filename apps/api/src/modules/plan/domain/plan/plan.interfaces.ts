import type { IAlertChannel } from "#api/modules/plan/domain/alert/alert.interfaces";
import type {
  IBlockRepository,
  ILessonLibrary,
} from "#api/modules/plan/domain/block/block.interfaces";
import type { IEveningRepository } from "#api/modules/plan/domain/evening/evening.interfaces";
import type { IJobLinks, IJobRepository } from "#api/modules/plan/domain/job/job.interfaces";
import type { IPushRepository } from "#api/modules/plan/domain/push/push.interfaces";
import type { ITaskRepository } from "#api/modules/plan/domain/task/task.interfaces";

export interface IPlan {
  blocks: IBlockRepository;
  lessons: ILessonLibrary;
  jobs: IJobRepository;
  links: IJobLinks;
  tasks: ITaskRepository;
  evenings: IEveningRepository;
  subscriptions: IPushRepository;
  channels: IAlertChannel[];
  pushKey: string | null;
}

export interface IPlanPageRequest {
  page: number;
  pageSize: number;
}
