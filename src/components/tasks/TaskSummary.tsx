import { StyleSheet, View } from 'react-native';
import type { HouseholdTask } from '../../services/taskService';
import { filterTasks, isDueSoon, isOverdue } from '../../utils/taskFilters';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface TaskSummaryProps {
  tasks: HouseholdTask[];
  currentUserId: string;
}

/** How many open tasks are overdue, due soon and assigned to the signed-in member. */
export function TaskSummary({ tasks, currentUserId }: TaskSummaryProps) {
  const counts = [
    { label: 'Overdue', count: tasks.filter(isOverdue).length },
    { label: 'Due soon', count: tasks.filter(isDueSoon).length },
    { label: 'Yours', count: filterTasks(tasks, 'mine', currentUserId).length },
  ];

  return (
    <View style={styles.container} accessibilityRole="summary">
      {counts.map(({ label, count }) => (
        <View key={label} style={styles.count}>
          <Text size="xl" weight="bold" tone="inverse">{count}</Text>
          <Text size="sm" tone="inverseMuted">{label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', paddingVertical: 12, borderRadius: radius.lg, backgroundColor: colors.primary },
  count: { flex: 1, alignItems: 'center' },
});
