export function toActivePath(pathname: string, topic: string | undefined): string {
  if (topic) {
    return "";
  }
  return pathname;
}
