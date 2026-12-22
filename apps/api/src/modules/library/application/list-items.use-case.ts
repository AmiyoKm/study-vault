import type {
  IItemPage,
  IItemPageRequest,
  IItemRepository,
} from "#api/modules/library/domain/item.interfaces";

export async function listItems(
  repository: IItemRepository,
  { page, pageSize }: IItemPageRequest,
): Promise<IItemPage> {
  const [items, total] = await Promise.all([
    repository.findPage({ page, pageSize }),
    repository.count(),
  ]);
  return { items, page, pageSize, total };
}
