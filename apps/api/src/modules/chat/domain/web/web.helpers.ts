import { URL_END_PATTERN, URL_SCHEME_PATTERN } from "#api/modules/chat/domain/web/web.constants";

function toBareUrl(value: string): string | null {
  const url = URL.parse(value);
  if (!url) {
    return null;
  }
  return url.href.replace(URL_SCHEME_PATTERN, "").replace(URL_END_PATTERN, "");
}

export function isKnownUrl(value: string, knownTexts: string[]): boolean {
  const bareUrl = toBareUrl(value);
  return bareUrl !== null && knownTexts.some((text) => text.includes(bareUrl));
}
