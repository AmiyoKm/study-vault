import { Link } from "@tanstack/react-router";
import { FileQuestionIcon } from "lucide-react";

import { AppPage } from "@/components/layout/AppPage/index.ts";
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
    <AppPage title="Not found">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileQuestionIcon />
          </EmptyMedia>
          <EmptyTitle>This page does not exist</EmptyTitle>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" nativeButton={false} render={<Link to="/library" />}>
            Library
          </Button>
        </EmptyContent>
      </Empty>
    </AppPage>
  );
}
