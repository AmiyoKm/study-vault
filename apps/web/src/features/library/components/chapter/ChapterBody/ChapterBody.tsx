import { LoadError } from "@/components/feedback/LoadError/index.ts";
import { Container } from "@/components/layout/Container/index.ts";
import { Spinner } from "@/components/ui/spinner.tsx";
import type { IChapterBodyProps } from "@/features/library/components/chapter/ChapterBody/ChapterBody.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function ChapterBody({ error, isFetching, onRetry, children }: IChapterBodyProps) {
  if (children) {
    return children;
  }
  if (error) {
    return (
      <div className="py-8">
        <Container>
          <LoadError
            title="Could not load the chapter"
            message={apiErrorMessage(error)}
            isRetrying={isFetching}
            onRetry={onRetry}
          />
        </Container>
      </div>
    );
  }
  return (
    <div className="flex h-full items-center justify-center">
      <Spinner />
    </div>
  );
}
