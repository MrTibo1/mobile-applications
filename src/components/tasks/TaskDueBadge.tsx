import { daysFromToday, DUE_SOON_DAYS } from '../../utils/date';
import { Badge } from '../primitives/Badge';

interface TaskDueBadgeProps {
  deadline: string | null;
  isCompleted: boolean;
}

/** Describes a due date from yesterday or earlier up to a few days ahead. */
function describeDueDate(daysLeft: number): string {
  if (daysLeft < 0) return `Overdue by ${-daysLeft} ${daysLeft === -1 ? 'day' : 'days'}`;
  if (daysLeft === 0) return 'Due today';
  if (daysLeft === 1) return 'Due tomorrow';
  return `Due in ${daysLeft} days`;
}

export function TaskDueBadge({ deadline, isCompleted }: TaskDueBadgeProps) {
  if (!deadline || isCompleted) return null;

  const daysLeft = daysFromToday(deadline);
  if (daysLeft === null || daysLeft > DUE_SOON_DAYS) return null;

  return <Badge label={describeDueDate(daysLeft)} variant={daysLeft < 0 ? 'error' : 'warning'} />;
}
