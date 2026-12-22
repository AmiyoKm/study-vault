import { CircleAlertIcon } from "lucide-react";

import type { ILoadErrorProps } from "@/components/feedback/LoadError/LoadError.interfaces.ts";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert.tsx";
import { Button } from "@/components/ui/button.tsx";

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
