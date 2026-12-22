import { Link, useLocation, useParams, useSearch } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { useState } from "react";

import { useItem } from "@/api/items/items.queries.ts";
import { Container } from "@/components/layout/Container/index.ts";
import { PageBar } from "@/components/layout/PageBar/index.ts";
import { Button } from "@/components/ui/button.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { ChapterFrame } from "@/features/library/components/ChapterFrame/index.ts";
import { ChapterMenu } from "@/features/library/components/ChapterMenu/index.ts";
import { LoadError } from "@/features/library/components/LoadError/index.ts";
import { EChapterDialog } from "@/features/library/containers/ChapterContainer/ChapterContainer.enums.ts";
import { DeleteContainer } from "@/features/library/containers/DeleteContainer/index.ts";
import { EditContainer } from "@/features/library/containers/EditContainer/index.ts";
import { NotFoundContainer } from "@/features/library/containers/NotFoundContainer/index.ts";
import { apiErrorMessage, isNotFound } from "@/shared/http/http.helpers.ts";

export function ChapterContainer() {
  const [dialog, setDialog] = useState<EChapterDialog | null>(null);
  const { slug } = useParams({ from: "/items/$slug" });
  const target = useSearch({ from: "/items/$slug" });
  const hash = useLocation({ select: (location) => location.hash });
  const { data: item, error, isPending, isFetching, refetch } = useItem(slug);

  if (isNotFound(error)) {
    return <NotFoundContainer />;
  }

  const title = item?.title ?? "";

  return (
    <div className="flex h-dvh flex-col">
      <title>{title || "Library"}</title>
      <PageBar
        title={title}
        start={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Library"
            nativeButton={false}
            render={<Link to="/" />}
          >
            <ArrowLeftIcon />
          </Button>
        }
        end={
          item && (
            <ChapterMenu
              onEdit={() => setDialog(EChapterDialog.EDIT)}
              onDelete={() => setDialog(EChapterDialog.DELETE)}
            />
          )
        }
      />
      <main className="min-h-0 flex-1">
        {isPending && (
          <div className="flex h-full items-center justify-center">
            <Spinner />
          </div>
        )}
        {error && !item && (
          <div className="py-8">
            <Container>
              <LoadError
                title="Could not load the chapter"
                message={apiErrorMessage(error)}
                isRetrying={isFetching}
                onRetry={() => void refetch()}
              />
            </Container>
          </div>
        )}
        {item && <ChapterFrame slug={slug} title={title} hash={hash} {...target} />}
      </main>
      {item && dialog === EChapterDialog.EDIT && (
        <EditContainer slug={slug} fields={item} onClose={() => setDialog(null)} />
      )}
      {item && dialog === EChapterDialog.DELETE && (
        <DeleteContainer slug={slug} title={title} onClose={() => setDialog(null)} />
      )}
    </div>
  );
}
