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

export function toItemQuery({ q, topic, label, day, page = 1 }: IItemFilters) {
  return {
    page,
    pageSize: ITEM_PAGE_SIZE,
    ...(q && { q }),
    ...(topic && { topic }),
    ...(label && { label }),
    ...(day && { day }),
  };
}

export async function uploadItem({ html, media, fields, onFileStart }: IItemUpload): Promise<void> {
  const { day, ...rest } = fields;
  onFileStart(1);
  const { slug } = await ensureOk(api.items.post({ html, ...rest, ...(day && { day }) }));
  let fileNumber = 1;
  for (const file of media) {
    fileNumber += 1;
    onFileStart(fileNumber);
    // biome-ignore lint/performance/noAwaitInLoops: one upload at a time keeps the memory use low
    await uploadMedia(slug, file);
  }
}

export function updateItem({ slug, fields }: IItemUpdate): Promise<void> {
  const { title, topic, day, labels } = fields;
  return ensureDone(api.items({ slug }).patch({ title, topic, day, labels }));
}

export function deleteItem(slug: string): Promise<void> {
  return ensureDone(api.items({ slug }).delete());
}
