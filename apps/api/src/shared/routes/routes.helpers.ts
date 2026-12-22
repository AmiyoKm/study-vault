import { ROUTES } from "#api/shared/routes/routes.constants";

export function isApiPath(pathname: string): boolean {
  return pathname === ROUTES.API_PREFIX || pathname.startsWith(`${ROUTES.API_PREFIX}/`);
}
