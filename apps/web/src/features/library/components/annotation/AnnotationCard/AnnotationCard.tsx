import { cn } from "cn";
import {
  ArrowUpRightIcon,
  BookmarkIcon,
  HighlighterIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";

import { ANNOTATION_KIND, ANNOTATION_NOTE_MAX } from "@/api/annotations/annotations.constants.ts";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { useNoteEditor } from "@/features/library/components/annotation/AnnotationCard/AnnotationCard.helpers.ts";
import type { IAnnotationCardProps } from "@/features/library/components/annotation/AnnotationCard/AnnotationCard.interfaces.ts";
import { formatClock } from "@/shared/video/video.helpers.ts";

export function AnnotationCard(props: IAnnotationCardProps) {
  const { annotation, isHighlighted = false, showItemTitle = false, isSaving, isDeleting } = props;
  const editor = useNoteEditor(annotation.note, (note) => props.onSaveNote(annotation.id, note));
  const isBookmark = annotation.kind === ANNOTATION_KIND.BOOKMARK;
  return (
    <article
      data-active={isHighlighted}
      className={cn(
        "bg-card flex min-w-0 flex-col gap-2 rounded-lg border p-3 text-sm",
        isHighlighted && "border-primary ring-primary/30 ring-2",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Badge variant="secondary" className="shrink-0 gap-1">
            {isBookmark && <BookmarkIcon className="size-3" />}
            {!isBookmark && <HighlighterIcon className="size-3" />}
            {isBookmark &&
              annotation.timestampSeconds !== null &&
              formatClock(annotation.timestampSeconds)}
            {!isBookmark && "Highlight"}
          </Badge>
          {showItemTitle && (
            <span className="text-muted-foreground truncate text-xs">{annotation.itemTitle}</span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Jump to source"
            onClick={() => props.onJump(annotation)}
          >
            <ArrowUpRightIcon />
          </Button>
          <Button variant="ghost" size="icon-xs" aria-label="Edit note" onClick={editor.startEdit}>
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Delete annotation"
            disabled={isDeleting}
            onClick={() => props.onDelete(annotation.id)}
          >
            <Trash2Icon />
          </Button>
        </div>
      </div>
      {annotation.quote && (
        <blockquote className="bg-muted text-foreground rounded px-2 py-1 text-xs wrap-break-word">
          {annotation.quote}
        </blockquote>
      )}
      {editor.isEditing && (
        <div className="flex flex-col gap-2">
          <Textarea
            value={editor.draft}
            maxLength={ANNOTATION_NOTE_MAX}
            placeholder="Write a note"
            onChange={(event) => editor.setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                editor.cancelEdit();
              }
            }}
            className="min-h-16 text-xs"
          />
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="xs" onClick={editor.cancelEdit}>
              Cancel
            </Button>
            <Button size="xs" disabled={isSaving} onClick={editor.submitEdit}>
              Save
            </Button>
          </div>
        </div>
      )}
      {!editor.isEditing && annotation.note && (
        <p className="text-muted-foreground text-xs wrap-break-word whitespace-pre-wrap">
          {annotation.note}
        </p>
      )}
    </article>
  );
}
