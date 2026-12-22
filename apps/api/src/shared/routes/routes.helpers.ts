import { ROUTES } from "#api/shared/routes/routes.constants";
import type { IVideoTime } from "#api/shared/routes/routes.interfaces";

export function isRouteUnder(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isAppPath(pathname: string): boolean {
  return [ROUTES.API, ROUTES.CHAPTERS, ROUTES.MEDIA].some((prefix) =>
    isRouteUnder(pathname, prefix),
  );
}

export function itemPagePath(slug: string): string {
  return `${ROUTES.ITEM_PAGE}/${slug}`;
}

export function matchPath(slug: string, anchor: string, video: IVideoTime | null): string {
  const path = itemPagePath(slug);
  if (video) {
    const query = new URLSearchParams({
      video: video.fileName,
      time: String(Math.floor(video.startSeconds)),
    });
    return `${path}?${query}`;
  }
  if (!anchor) {
    return path;
  }
  return `${path}#${anchor}`;
}
