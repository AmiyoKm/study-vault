import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet.tsx";
import type { IChatSheetProps } from "@/features/chat/components/panel/ChatSheet/ChatSheet.interfaces.ts";

export function ChatSheet({ onClose, children }: IChatSheetProps) {
  const router = useRouter();

  useEffect(() => router.subscribe("onResolved", onClose), [router, onClose]);

  return (
    <Sheet open={true} onOpenChange={onClose}>
      <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-full">
        <SheetHeader className="border-b">
          <SheetTitle>Ask AI</SheetTitle>
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  );
}
