import { StyleSheet, View } from 'react-native';
import type { HouseholdTask } from '../../services/taskService';
import { daysFromToday, DUE_SOON_DAYS } from '../../utils/date';
import { IconBadge } from '../common/IconBadge';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface TaskDueSoonSummaryProps {
  tasks: HouseholdTask[];
  /** Id of the signed-in member, used to count the due-soon tasks assigned to them (Story_004). */
  currentUserId: string;
}

/**
 * A task is "due soon" when it is not completed and its due date is today through the next
 * 3 days. Overdue tasks and tasks without a due date are not due soon.
 * Single definition shared by both counts in the summary so they always agree
 * (Story_004, BR-ASSIGN-008).
 */
function isDueSoon(task: HouseholdTask): boolean {
  if (task.isCompleted || !task.deadline) return false;
  const daysLeft = daysFromToday(task.deadline);
  return daysLeft !== null && daysLeft >= 0 && daysLeft <= DUE_SOON_DAYS;
}

/**
 * Shows how many tasks are due soon and how many of those are assigned to the signed-in
 * member ("N assigned to you"), Story_004 / DEC-009.
 */
export function TaskDueSoonSummary({ tasks, currentUserId }: TaskDueSoonSummaryProps) {
  const dueSoonTasks = tasks.filter(isDueSoon);
  const dueSoonCount = dueSoonTasks.length;
  const assignedToYouCount = dueSoonTasks.filter((task) => task.assignedTo === currentUserId).length;

  return (
    <View style={styles.container} accessibilityRole="summary">
      <IconBadge name="calendar-outline" />
      <View style={styles.copy}>
        <Text weight="bold" tone="inverse">Due soon</Text>
        <Text size="sm" tone="inverseMuted">Today through the next 3 days</Text>
        <Text size="sm" weight="medium" tone="inverse">{assignedToYouCount} assigned to you</Text>
      </View>
      <Text size="xl" weight="bold" tone="inverse">{dueSoonCount}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: radius.lg, backgroundColor: colors.primary },
  copy: { flex: 1, gap: 2 },
});
