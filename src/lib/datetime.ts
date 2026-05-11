import { formatDistanceToNowStrict } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";

const DEFAULT_TIMEZONE = "Asia/Kolkata";

export function formatInTimezone(
  date: Date,
  tz: string,
  formatString: string
): string {
  const timeZone = tz || DEFAULT_TIMEZONE;

  try {
    return formatInTimeZone(date, timeZone, formatString);
  } catch {
    return formatInTimeZone(date, DEFAULT_TIMEZONE, formatString);
  }
}

export function minutesUntil(date: Date): number {
  return Math.ceil((date.getTime() - Date.now()) / 60000);
}

export function isWithinMinutes(date: Date, minutes: number): boolean {
  const diff = minutesUntil(date);
  return diff >= 0 && diff <= minutes;
}

export function timeUntil(date: Date): string {
  return formatDistanceToNowStrict(date, { addSuffix: true });
}
