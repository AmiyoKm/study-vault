import type {
  IApplyTaskCreate,
  IMessageTaskCreate,
} from "#api/modules/plan/domain/task/task.interfaces";

export type TTaskCreate = IApplyTaskCreate | IMessageTaskCreate;
