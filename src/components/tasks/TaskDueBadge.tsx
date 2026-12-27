import { StyleSheet, View } from 'react-native';
import { daysFromToday, DUE_SOON_DAYS } from '../../utils/date';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';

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

  const isOverdue = daysLeft < 0;

  return (
    <View style={[styles.badge, isOverdue ? styles.overdue : styles.upcoming]}>
      <Text size="sm" weight="bold" tone={isOverdue ? 'danger' : 'warning'}>{describeDueDate(daysLeft)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  upcoming: { backgroundColor: colors.warningSoft },
  overdue: { backgroundColor: colors.dangerSoft },
});
