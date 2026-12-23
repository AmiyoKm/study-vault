import type { IJobLinks } from "#api/modules/plan/domain/job/job.interfaces";
import {
  CLOSED_LINK_PARAM,
  CLOSED_LINK_STATUSES,
  HOME_PATH,
  LINK_TIMEOUT_MS,
  TRAILING_SLASHES,
} from "#api/modules/plan/infrastructure/job/job.constants";
import { logError } from "#api/shared/http/http.helpers";

function toFolder(pathname: string): string {
  return `${pathname.replace(TRAILING_SLASHES, "")}/`;
}

function isSentAway(from: URL, to: URL): boolean {
  const start = toFolder(from.pathname);
  const end = toFolder(to.pathname);
  const isMarkedClosed =
    to.searchParams.has(CLOSED_LINK_PARAM) && !from.searchParams.has(CLOSED_LINK_PARAM);
  const isOtherHome = from.origin !== to.origin && end === HOME_PATH;
  return isMarkedClosed || (start !== end && start.startsWith(end) && !isOtherHome);
}

export const jobLinks: IJobLinks = {
  isOpen: async (url) => {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(LINK_TIMEOUT_MS) });
      await response.body?.cancel();
      return !(
        CLOSED_LINK_STATUSES.includes(response.status) ||
        isSentAway(new URL(url), new URL(response.url || url))
      );
    } catch (error) {
      logError(url, error);
      return true;
    }
  },
};
