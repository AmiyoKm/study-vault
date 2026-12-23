import { BellIcon } from "lucide-react";

import { Button } from "@/components/ui/button.tsx";
import type { IPushButtonProps } from "@/features/plan/components/push/PushButton/PushButton.interfaces.ts";

export function PushButton({ error, isSaving, onClick }: IPushButtonProps) {
  return (
    <>
      {error && (
        <output role="alert" className="text-destructive text-xs">
          {error}
        </output>
      )}
      <Button variant="outline" size="sm" disabled={isSaving} onClick={onClick}>
        <BellIcon data-icon="inline-start" />
        Turn on notifications
      </Button>
    </>
  );
}
