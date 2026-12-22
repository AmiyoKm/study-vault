import { CircleAlertIcon } from "lucide-react";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert.tsx";
import { Button } from "@/components/ui/button.tsx";
import type { ILibraryErrorProps } from "@/features/library/components/LibraryError/LibraryError.interfaces.ts";

export function LibraryError({ message, isRetrying, onRetry }: ILibraryErrorProps) {
  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>Could not load the library</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
      <AlertAction>
        <Button variant="outline" size="sm" disabled={isRetrying} onClick={onRetry}>
          Retry
        </Button>
      </AlertAction>
    </Alert>
  );
}
