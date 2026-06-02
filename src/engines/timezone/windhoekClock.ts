import { toZonedTime, format } from "date-fns-tz";

export const WINDHOEK_TZ = "Africa/Windhoek";

/** Returns a Date object representing the current moment in Windhoek time */
export function getWindhoekNow(): Date {
  return toZonedTime(new Date(), WINDHOEK_TZ);
}

/** Converts a UTC timestamp to Windhoek local time */
export function utcToWindhoek(utcDate: Date | string | number): Date {
  return toZonedTime(new Date(utcDate), WINDHOEK_TZ);
}

/** Returns HH:MM:SS string in Windhoek time */
export function getWindhoekTimeString(): string {
  return format(getWindhoekNow(), "HH:mm:ss", { timeZone: WINDHOEK_TZ });
}

/** Returns total minutes since midnight in Windhoek time */
export function getWindhoekMinutesSinceMidnight(): number {
  const now = getWindhoekNow();
  return now.getHours() * 60 + now.getMinutes();
}

/** Compares current Windhoek time to a target HH:MM */
export function isWindhoekTimePast(hour: number, minute: number): boolean {
  const now = getWindhoekNow();
  const targetMins = hour * 60 + minute;
  const currentMins = now.getHours() * 60 + now.getMinutes();
  return currentMins >= targetMins;
}
