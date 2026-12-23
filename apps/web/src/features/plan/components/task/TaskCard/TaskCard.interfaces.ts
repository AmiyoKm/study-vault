import type { TTask, TTaskAnswer } from "@/api/tasks/tasks.types.ts";

export interface ITaskCardProps {
  task: TTask;
  error: string | null;
  isSaving: boolean;
  onAnswer: (answer: TTaskAnswer) => void;
}
