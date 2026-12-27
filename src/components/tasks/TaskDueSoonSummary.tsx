import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import type { HouseholdTask } from '../../services/taskService';
import { daysFromToday, DUE_SOON_DAYS } from '../../utils/date';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';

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
      <View style={styles.icon}>
        <Ionicons name="calendar-outline" size={19} color={colors.primary} />
      </View>
      <View style={styles.copy}>
        <Text weight="bold">Due soon</Text>
        <Text tone="muted">Today through the next 3 days</Text>
        <Text size="sm" weight="medium" tone="primary">{assignedToYouCount} assigned to you</Text>
      </View>
      <Text weight="bold" tone="primary" style={styles.count}>{dueSoonCount}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 64, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider, flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 2 },
  count: { fontSize: 24, lineHeight: 30, minWidth: 32, textAlign: 'right' },
});
