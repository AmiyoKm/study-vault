export const ROUTES = {
  ACCESS_CERTS: "/cdn-cgi/access/certs",
  API: "/api",
  CHAPTERS: "/c",
  MEDIA: "/media",
  ITEMS: "/api/items",
  ITEM: "/api/items/:slug",
  ITEM_FILE: "/api/items/:slug/files/:name",
  FACETS: "/api/facets",
  CHAPTER: "/c/:slug",
  VIDEO: "/media/:name",
  ITEM_PAGE: "/items",
} as const;
