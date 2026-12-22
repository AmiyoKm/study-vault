import { ROUTES } from "#api/shared/routes/routes.constants";

export function isAppPath(pathname: string): boolean {
  return [ROUTES.API, ROUTES.CHAPTERS, ROUTES.MEDIA].some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function itemPagePath(slug: string): string {
  return `${ROUTES.ITEM_PAGE}/${slug}`;
}
