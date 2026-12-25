/* Every date and hour follows the visitor's own clock. */
export const ZONE = new Intl.DateTimeFormat().resolvedOptions().timeZone;
export const PLACE = "当地";
export const zoneAt = (_ms: number, zone = ZONE) => zone;

// Explicitly choose 00–23. Some browsers use 24:xx for midnight with hour12: false.
export const clockOptions = {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
} as const;
export const time = (value: number) =>
  new Date(value).toLocaleString("en-US", { ...clockOptions, timeZone: ZONE });
export const day = (value: number) =>
  new Date(value).toLocaleDateString("sv-SE", { timeZone: ZONE });
