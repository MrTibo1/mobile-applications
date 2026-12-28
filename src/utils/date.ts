const DAY_IN_MS = 86_400_000;

/** Tasks due today through this many days ahead count as due soon. */
export const DUE_SOON_DAYS = 3;

/** Formats a date as YYYY-MM-DD in local time. */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Reads a YYYY-MM-DD date in local time, or returns null when it is not a real date. */
export function parseDateKey(dateKey: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null;
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  // Dates such as 31 February roll over to another day, so they no longer match.
  return toDateKey(date) === dateKey ? date : null;
}

/** Turns a stored timestamp into YYYY-MM-DD, or an empty string when there is none. */
export function timestampToDateKey(timestamp: string | null): string {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? '' : toDateKey(date);
}

/** Whole calendar days from today; negative when the date has passed, null when it is invalid. */
export function daysFromToday(timestamp: string): number | null {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;
  // UTC days are always 24 hours, so daylight saving changes cannot shift the result.
  const toUtcDay = (value: Date) => Date.UTC(value.getFullYear(), value.getMonth(), value.getDate());
  return Math.round((toUtcDay(date) - toUtcDay(new Date())) / DAY_IN_MS);
}

/** Describes a past day in a few words: "today", "yesterday", "3 days ago", or "on" its date after a week. */
export function describePastDay(timestamp: string): string {
  const daysAgo = -(daysFromToday(timestamp) ?? 0);
  if (daysAgo <= 0) return 'today';
  if (daysAgo === 1) return 'yesterday';
  if (daysAgo <= 7) return `${daysAgo} days ago`;
  return `on ${new Date(timestamp).toLocaleDateString()}`;
}
