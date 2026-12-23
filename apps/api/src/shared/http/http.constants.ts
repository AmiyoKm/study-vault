export const ERROR_MESSAGE_MAX_LENGTH = 200;

export const SLUG_PATTERN = "^[a-z0-9]+(?:-[a-z0-9]+)*$";
// biome-ignore lint/security/noSecrets: this is a pattern, not a secret
export const TEXT_PATTERN = "^[^\\x00-\\x1F]*[^\\s\\x00-\\x1F][^\\x00-\\x1F]*$";
// biome-ignore lint/security/noSecrets: this is a pattern, not a secret
export const MULTILINE_TEXT_PATTERN = "^[^\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F]*$";
export const REQUIRED_MULTILINE_TEXT_PATTERN =
  // biome-ignore lint/security/noSecrets: this is a pattern, not a secret
  "^[^\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F]*[^\\s\\x00-\\x1F][^\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F]*$";
export const BASE64URL_PATTERN = "^[A-Za-z0-9_-]+$";
export const LINK_PATTERN = "^https://[^\\s\\x00-\\x1F]+$";
