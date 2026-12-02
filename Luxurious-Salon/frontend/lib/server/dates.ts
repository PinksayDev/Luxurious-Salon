// Helpers for date-only values (YYYY-MM-DD), such as an appointment's preferred date.
// Dates are stored at midnight UTC so the calendar day never shifts between time zones.

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Today's date in the given time zone, as YYYY-MM-DD. */
export function todayInTimeZone(timeZone: string, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** True if the text is a real calendar date in YYYY-MM-DD form (rejects e.g. 2026-02-30). */
export function isValidDateOnly(value: string): boolean {
  const match = DATE_ONLY.exec(value);
  if (!match) return false;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.toISOString().slice(0, 10) === value;
}

/** Converts YYYY-MM-DD to a Date at midnight UTC (for storing in a DATE column). */
export function dateOnlyToDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

/** Converts a stored DATE back to YYYY-MM-DD. */
export function dateToDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Adds whole days to a YYYY-MM-DD date. */
export function addDays(value: string, days: number): string {
  const date = dateOnlyToDate(value);
  date.setUTCDate(date.getUTCDate() + days);
  return dateToDateOnly(date);
}
