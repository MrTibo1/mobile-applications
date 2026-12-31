import { daysFromToday, DUE_SOON_DAYS } from '../../utils/date';
import { MutedText } from '../common/MutedText';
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

/** The due date: highlighted when it is close or has passed, otherwise just the date. */
export function TaskDueBadge({ deadline, isCompleted }: TaskDueBadgeProps) {
  if (!deadline) return null;
  const daysLeft = daysFromToday(deadline);
  if (daysLeft === null) return null;
  if (isCompleted || daysLeft > DUE_SOON_DAYS) {
    return <MutedText size="sm">{new Date(deadline).toLocaleDateString()}</MutedText>;
  }

  return <Badge label={describeDueDate(daysLeft)} variant={daysLeft < 0 ? 'error' : 'warning'} />;
}
