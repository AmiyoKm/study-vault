const RATE_SLOW = 0.75;
const RATE_NORMAL = 1;
const RATE_MEDIUM = 1.25;
const RATE_FAST = 1.5;
const RATE_FASTER = 1.75;
const RATE_DOUBLE = 2;

export const PLAYBACK_RATE_KEY = "study-vault:playback-rate";
export const PLAYBACK_RATES: readonly number[] = [
  RATE_SLOW,
  RATE_NORMAL,
  RATE_MEDIUM,
  RATE_FAST,
  RATE_FASTER,
  RATE_DOUBLE,
];
export const DEFAULT_PLAYBACK_RATE = RATE_NORMAL;
export const SEEK_STEP_SECONDS = 10;
export const EDITABLE_SHORTCUT_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);
export const RATE_OPTIONS = PLAYBACK_RATES.map((rate) => ({
  value: String(rate),
  label: `${rate}x`,
}));
