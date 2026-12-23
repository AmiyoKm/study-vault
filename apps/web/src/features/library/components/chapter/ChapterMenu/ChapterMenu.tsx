import {
  BookmarkCheckIcon,
  BookmarkIcon,
  CircleCheckBigIcon,
  CircleIcon,
  EllipsisIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";

import { Button } from "@/components/ui/button.tsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx";
import type { IChapterMenuProps } from "@/features/library/components/chapter/ChapterMenu/ChapterMenu.interfaces.ts";

export function ChapterMenu({
  isSaved,
  isCompleted,
  onSaveToggle,
  onCompleteToggle,
  onEdit,
  onDelete,
}: IChapterMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Actions" />}>
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem className="sm:hidden" onClick={onCompleteToggle}>
          {isCompleted && <CircleCheckBigIcon />}
          {!isCompleted && <CircleIcon />}
          {isCompleted && "Completed"}
          {!isCompleted && "Mark complete"}
        </DropdownMenuItem>
        <DropdownMenuItem className="sm:hidden" onClick={onSaveToggle}>
          {isSaved && <BookmarkCheckIcon />}
          {!isSaved && <BookmarkIcon />}
          {isSaved && "Saved"}
          {!isSaved && "Save"}
        </DropdownMenuItem>
        <DropdownMenuSeparator className="sm:hidden" />
        <DropdownMenuItem onClick={onEdit}>
          <PencilIcon />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <Trash2Icon />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
