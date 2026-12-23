import { LoadError } from "@/components/feedback/LoadError/index.ts";
import { AppPage } from "@/components/layout/AppPage/index.ts";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { AnnotationCard } from "@/features/library/components/annotation/AnnotationCard/index.ts";
import { FILTER_OPTIONS } from "@/features/library/components/annotation/AnnotationsPanel/AnnotationsPanel.constants.ts";
import type { TAnnotationFilter } from "@/features/library/components/annotation/AnnotationsPanel/AnnotationsPanel.types.ts";
import { useNotesPage } from "@/features/library/containers/annotation/NotesPageContainer/NotesPageContainer.helpers.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function NotesPageContainer() {
  const view = useNotesPage();
  const { query, rows, page, totalPages } = view;
  const showEmpty = !(query.error ?? query.isLoading) && rows.length === 0;
  const showList = !(query.error ?? query.isLoading) && rows.length > 0;
  return (
    <AppPage title="Notes">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            aria-label="Search notes"
            placeholder="Search notes and highlights"
            value={view.search}
            onChange={(event) => view.handleSearchChange(event.target.value)}
            className="sm:flex-1"
          />
          <Select<TAnnotationFilter>
            items={FILTER_OPTIONS}
            value={view.filter}
            onValueChange={view.handleFilterChange}
          >
            <SelectTrigger aria-label="Filter by type" className="w-full sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FILTER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {query.error && (
          <LoadError
            title="Could not load notes"
            message={apiErrorMessage(query.error)}
            isRetrying={query.isFetching}
            onRetry={() => void query.refetch()}
          />
        )}
        {!query.error && query.isLoading && (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        )}
        {showEmpty && (
          <p className="text-muted-foreground py-12 text-center text-sm">
            No highlights or bookmarks found
          </p>
        )}
        {showList && (
          <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
            {rows.map((annotation) => (
              <AnnotationCard
                key={annotation.id}
                annotation={annotation}
                showItemTitle={true}
                isSaving={view.isSaving}
                isDeleting={view.isDeleting}
                onJump={view.handleJump}
                onSaveNote={view.handleSaveNote}
                onDelete={view.handleDelete}
              />
            ))}
          </div>
        )}
        {totalPages > 1 && (
          <div className="flex items-center justify-end gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={view.prevPage}>
              Previous
            </Button>
            <span className="text-muted-foreground text-xs tabular-nums">
              {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={view.nextPage}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </AppPage>
  );
}
