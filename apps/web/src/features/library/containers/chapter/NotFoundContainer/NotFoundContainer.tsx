import { Link } from "@tanstack/react-router";
import { FileQuestionIcon } from "lucide-react";

import { Button } from "@/components/ui/button.tsx";
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";

export function NotFoundContainer() {
  return (
    <main className="flex min-h-dvh">
      <title>Not found</title>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileQuestionIcon />
          </EmptyMedia>
          <EmptyTitle>Not found</EmptyTitle>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" nativeButton={false} render={<Link to="/" />}>
            Library
          </Button>
        </EmptyContent>
      </Empty>
    </main>
  );
}
