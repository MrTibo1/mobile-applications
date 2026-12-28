import { StyleSheet, View } from 'react-native';
import type { HouseholdMember } from '../../services/householdService';
import type { HouseholdTask } from '../../services/taskService';
import { timestampToDateKey } from '../../utils/date';
import { TaskAssigneePicker } from './TaskAssigneePicker';
import { TaskDueBadge } from './TaskDueBadge';
import { CompletionToggle } from '../common/CompletionToggle';
import { DatePickerField } from '../common/DatePickerField';
import { EditableListText } from '../common/EditableListText';
import { LastUpdated } from '../common/LastUpdated';
import { Card } from '../primitives/Card';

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
        <View style={styles.toggle}>
          <CompletionToggle
            isCompleted={task.isCompleted}
            accessibilityLabel={`Mark ${task.message} ${task.isCompleted ? 'incomplete' : 'complete'}`}
            disabled={disabled}
            onToggle={onToggle}
          />
        </View>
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
          <LastUpdated userName={task.updatedByName} updatedAt={task.updatedAt} />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  toggle: { marginTop: 4 },
  content: { flex: 1, minWidth: 0, gap: 6 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
