import { isHtmlFileName, toSlug } from "@study-vault/api/library/item-helpers";

import { ensureDone, ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { ITEM_PAGE_SIZE } from "@/api/items/items.constants.ts";
import type { IItemFilters, IItemUpdate, IItemUpload } from "@/api/items/items.interfaces.ts";
import { addErrorPrefix } from "@/shared/http/http.helpers.ts";

async function uploadMedia(slug: string, file: File): Promise<void> {
  try {
    await ensureDone(
      api
        .items({ slug })
        .files({ name: file.name })
        .put(undefined, {
          headers: { "content-length": file.size },
          fetch: { body: file },
        }),
    );
  } catch (error) {
    throw addErrorPrefix(file.name, error);
  }
}

export function isChapterFile({ name }: File): boolean {
  return isHtmlFileName(name);
}

export function toChapterSlug({ name }: File): string {
  return toSlug(name);
}

export function toItemQuery({ q, topic, label, isSaved, page = 1 }: IItemFilters) {
  return {
    page,
    pageSize: ITEM_PAGE_SIZE,
    ...(q && { q }),
    ...(topic && { topic }),
    ...(label && { label }),
    ...(isSaved && { isSaved }),
  };
}

export async function uploadItem({ html, media, fields, onFileStart }: IItemUpload): Promise<void> {
  onFileStart(1);
  const { slug } = await ensureOk(api.items.post({ html, ...fields }));
  let fileNumber = 1;
  for (const file of media) {
    fileNumber += 1;
    onFileStart(fileNumber);
    // biome-ignore lint/performance/noAwaitInLoops: one upload at a time keeps the memory use low
    await uploadMedia(slug, file);
  }
}

export function updateItem({ slug, fields }: IItemUpdate): Promise<void> {
  const { title, topic, labels } = fields;
  return ensureDone(api.items({ slug }).patch({ title, topic, labels }));
}

export function deleteItem(slug: string): Promise<void> {
  return ensureDone(api.items({ slug }).delete());
}
