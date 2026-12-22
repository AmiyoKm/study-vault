import { CircleAlertIcon } from "lucide-react";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert.tsx";
import { Button } from "@/components/ui/button.tsx";
import type { ILoadErrorProps } from "@/features/library/components/LoadError/LoadError.interfaces.ts";

export function LoadError({ title, message, isRetrying, onRetry }: ILoadErrorProps) {
  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
      <AlertAction>
        <Button variant="outline" size="sm" disabled={isRetrying} onClick={onRetry}>
          Retry
        </Button>
      </AlertAction>
    </Alert>
  );
}
