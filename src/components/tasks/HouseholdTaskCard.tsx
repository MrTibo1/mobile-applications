import { Pressable, StyleSheet, View } from 'react-native';
import type { HouseholdMember } from '../../services/householdService';
import type { HouseholdTask } from '../../services/taskService';
import { timestampToDateKey } from '../../utils/date';
import { TaskAssigneePicker } from './TaskAssigneePicker';
import { TaskDueBadge } from './TaskDueBadge';
import { DatePickerField } from '../common/DatePickerField';
import { EditableListText } from '../common/EditableListText';
import { Card } from '../primitives/Card';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';

interface HouseholdTaskCardProps {
  task: HouseholdTask;
  onToggle: () => void;
  onEdit: (message: string) => Promise<boolean>;
  onDeadlineChange: (deadline: string) => void;
  /** Household members offered by the assignee picker (Story_001). */
  members: HouseholdMember[];
  /** Called with the chosen member id, or null to clear the assignee (Story_001). */
  onAssigneeChange: (assigneeId: string | null) => void;
  disabled?: boolean;
}

export function HouseholdTaskCard({
  task,
  onToggle,
  onEdit,
  onDeadlineChange,
  members,
  onAssigneeChange,
  disabled = false,
}: HouseholdTaskCardProps) {
  return (
    <Card variant="listItem">
      <View style={styles.row}>
        <Pressable
          style={[styles.checkbox, task.isCompleted && styles.checkboxDone, disabled && styles.disabled]}
          onPress={onToggle}
          disabled={disabled}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: task.isCompleted }}
          accessibilityLabel={`Mark ${task.message} ${task.isCompleted ? 'incomplete' : 'complete'}`}
        >
          {task.isCompleted ? <Text weight="bold" tone="inverse">✓</Text> : null}
        </Pressable>
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <EditableListText
              value={task.message}
              accessibilityLabel={`Edit task: ${task.message}`}
              onCommit={onEdit}
              disabled={disabled}
              completed={task.isCompleted}
            />
            <DatePickerField
              label={`Due date for ${task.message}`}
              value={timestampToDateKey(task.deadline)}
              compact
              disabled={disabled}
              onChange={onDeadlineChange}
            />
          </View>
          <TaskDueBadge deadline={task.deadline} isCompleted={task.isCompleted} />
          <TaskAssigneePicker
            members={members}
            assigneeId={task.assignedTo ?? null}
            assigneeName={task.assignedToName ?? null}
            taskMessage={task.message}
            disabled={disabled}
            onChange={onAssigneeChange}
          />
          <Text size="sm" tone="subtle">
            Updated by {task.updatedByName} · {new Date(task.updatedAt).toLocaleString()}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkbox: { width: 26, height: 26, borderRadius: 7, borderWidth: 2, borderColor: colors.controlBorder, alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  disabled: { opacity: 0.7 },
  content: { flex: 1, gap: 5 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
