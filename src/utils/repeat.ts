export type RepeatInterval = 'daily' | 'weekly' | 'monthly';

/** The choices for how often a task comes back; null means it does not repeat. */
export const REPEAT_OPTIONS: { value: RepeatInterval | null; label: string }[] = [
  { value: null, label: 'Never' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export function describeRepeat(interval: RepeatInterval): string {
  return REPEAT_OPTIONS.find((option) => option.value === interval)?.label ?? '';
}

/** Moves a date a number of intervals ahead in local time. The 31st becomes the last day of a shorter month. */
function addIntervals(date: Date, interval: RepeatInterval, count: number): Date {
  const result = new Date(date);
  if (interval === 'monthly') {
    const lastDayOfMonth = new Date(date.getFullYear(), date.getMonth() + count + 1, 0).getDate();
    result.setMonth(date.getMonth() + count, Math.min(date.getDate(), lastDayOfMonth));
  } else {
    result.setDate(date.getDate() + count * (interval === 'weekly' ? 7 : 1));
  }
  return result;
}

/** The first deadline on the task's fixed schedule that has not passed yet, so missed turns are skipped. */
export function getNextDeadline(deadline: string, interval: RepeatInterval): string {
  const previous = new Date(deadline);
  const now = new Date();
  let count = 1;
  while (addIntervals(previous, interval, count) <= now) count += 1;
  return addIntervals(previous, interval, count).toISOString();
}
