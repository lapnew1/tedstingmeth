/** Browser-safe date, escaping and URL helpers. All schedule times display in ET. */

export const ET_TZ = "America/New_York";

const timeFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: ET_TZ,
  hour: "numeric",
  minute: "2-digit"
});
const dayLongFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: ET_TZ,
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric"
});
const dayKeyFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: ET_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
});

/** Calendar day (YYYY-MM-DD) in US Eastern time. */
export function etDayKey(timestamp: number): string {
  const parts = dayKeyFmt.formatToParts(new Date(timestamp));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** "6:30 PM" in Eastern Time. */
export function timeET(timestamp: number): string {
  return timeFmt.format(new Date(timestamp));
}

/** "6:30 PM ET" */
export function timeWithZoneET(timestamp: number): string {
  return `${timeET(timestamp)} ET`;
}

/** "Saturday, August 16, 2025" (also used for card date headers). */
export function dayLongET(timestamp: number): string {
  return dayLongFmt.format(new Date(timestamp));
}

/** "Saturday, August 16, 2025 - 6:30 PM ET" (stream page event-info format). */
export function eventDateTimeET(timestamp: number): string {
  return `${dayLongET(timestamp)} - ${timeWithZoneET(timestamp)}`;
}

/** Escape text for safe interpolation into HTML. */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/gu, "&amp;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;")
    .replace(/"/gu, "&quot;")
    .replace(/'/gu, "&#39;");
}

/** Escape text for an HTML attribute or JSON embedded in HTML. */
export function escapeAttr(value: unknown): string {
  return escapeHtml(value).replace(/`/gu, "&#96;");
}

/** Make a URL safe for an iframe src / link (https or http only). */
export function safeHttpsUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    return url.toString();
  } catch {
    return "";
  }
}
