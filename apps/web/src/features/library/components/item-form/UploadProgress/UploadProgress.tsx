import { Progress, ProgressLabel } from "@/components/ui/progress.tsx";
import type { IUploadProgressProps } from "@/features/library/components/item-form/UploadProgress/UploadProgress.interfaces.ts";

export function UploadProgress({ fileNumber, fileCount }: IUploadProgressProps) {
  return (
    <Progress value={fileNumber - 1} max={fileCount}>
      <ProgressLabel>
        Uploading {fileNumber} of {fileCount}
      </ProgressLabel>
    </Progress>
  );
}
