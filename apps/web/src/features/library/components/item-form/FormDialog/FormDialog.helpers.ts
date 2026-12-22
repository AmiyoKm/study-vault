import { useRouter } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";

import type { ILeaveGuard } from "@/features/library/components/item-form/FormDialog/FormDialog.interfaces.ts";

export function useLeaveGuard(shouldBlock: boolean): ILeaveGuard {
  const { history } = useRouter();
  const pendingNavigation = useRef<((isBlocked: boolean) => void) | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  const settle = useCallback((isBlocked: boolean) => {
    pendingNavigation.current?.(isBlocked);
    pendingNavigation.current = null;
    setIsLeaving(false);
  }, []);

  useEffect(() => {
    if (!shouldBlock) {
      return undefined;
    }
    return history.block({
      enableBeforeUnload: true,
      blockerFn: () =>
        new Promise<boolean>((resolve) => {
          pendingNavigation.current?.(true);
          pendingNavigation.current = resolve;
          setIsLeaving(true);
        }),
    });
  }, [history, shouldBlock]);

  useEffect(() => () => settle(false), [settle]);

  return { isLeaving, settle };
}
