import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { HouseholdMember } from '../../services/householdService';
import type { HouseholdTask } from '../../services/taskService';
import { timestampToDateKey } from '../../utils/date';
import type { RepeatInterval } from '../../utils/repeat';
import { TaskAssigneePicker } from './TaskAssigneePicker';
import { TaskFacts } from './TaskFacts';
import { TaskRepeatPicker } from './TaskRepeatPicker';
import { CompletionToggle } from '../common/CompletionToggle';
import { DatePickerField } from '../common/DatePickerField';
import { DeleteButton } from '../common/DeleteButton';
import { EditableListText } from '../common/EditableListText';
import { LastUpdated } from '../common/LastUpdated';
import { Card } from '../primitives/Card';
import { Icon } from '../primitives/Icon';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';

interface HouseholdTaskCardProps {
  task: HouseholdTask;
  /** Household members offered by the assignee picker (Story_001). */
  members: HouseholdMember[];
  /** A task that was just added: opens the card with its name selected, ready to type over. */
  isNew?: boolean;
  disabled?: boolean;
  onToggle: () => void;
  onEdit: (message: string) => Promise<boolean>;
  onDeadlineChange: (deadline: string) => void;
  /** Called with the chosen member id, or null to clear the assignee (Story_001). */
  onAssigneeChange: (assigneeId: string | null) => void;
  onRepeatChange: (interval: RepeatInterval | null) => void;
  onDelete: () => void;
}

/** A task as one compact row. Tapping it opens everything that can be changed. */
export function HouseholdTaskCard({
  task,
  members,
  isNew = false,
  disabled = false,
  onToggle,
  onEdit,
  onDeadlineChange,
  onAssigneeChange,
  onRepeatChange,
  onDelete,
}: HouseholdTaskCardProps) {
  const [isExpanded, setIsExpanded] = useState(isNew);
  const [isNaming, setIsNaming] = useState(isNew);
  const toggleExpanded = () => {
    setIsNaming(false);
    setIsExpanded((current) => !current);
  };

  return (
    <Card variant="listItem">
      <View style={styles.row}>
        <CompletionToggle
          isCompleted={task.isCompleted}
          accessibilityLabel={`Mark ${task.message} ${task.isCompleted ? 'incomplete' : 'complete'}`}
          disabled={disabled}
          onToggle={onToggle}
        />
        {isExpanded ? (
          <EditableListText
            value={task.message}
            accessibilityLabel={`Edit task: ${task.message}`}
            startsSelected={isNaming}
            onCommit={onEdit}
            disabled={disabled}
            completed={task.isCompleted}
          />
        ) : (
          <Pressable style={styles.summary} onPress={toggleExpanded}>
            <Text weight="medium" style={task.isCompleted ? styles.completed : undefined}>{task.message}</Text>
            <TaskFacts task={task} />
          </Pressable>
        )}
        <Pressable
          style={styles.expandButton}
          onPress={toggleExpanded}
          accessibilityRole="button"
          accessibilityLabel={`Details of ${task.message}`}
          aria-expanded={isExpanded}
        >
          <Icon name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color={colors.textMuted} />
        </Pressable>
      </View>
      {isExpanded ? (
        <View style={styles.details}>
          <DatePickerField
            label={`Due date for ${task.message}`}
            value={timestampToDateKey(task.deadline)}
            compact
            disabled={disabled}
            onChange={onDeadlineChange}
          />
          <TaskAssigneePicker
            members={members}
            assigneeId={task.assignedTo ?? null}
            assigneeName={task.assignedToName ?? null}
            taskMessage={task.message}
            disabled={disabled}
            onChange={onAssigneeChange}
          />
          <TaskRepeatPicker value={task.repeatInterval ?? null} disabled={disabled} onChange={onRepeatChange} />
          <LastUpdated userName={task.updatedByName} updatedAt={task.updatedAt} />
          <DeleteButton
            label="Delete task"
            confirmTitle="Delete this task?"
            confirmMessage={`"${task.message}" will be deleted for everyone${task.repeatInterval ? ' and will not repeat again' : ''}.`}
            disabled={disabled}
            onDelete={onDelete}
          />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  summary: { flex: 1, minWidth: 0, minHeight: 32, justifyContent: 'center', gap: 4 },
  completed: { textDecorationLine: 'line-through', color: colors.textMuted },
  expandButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  // Lines up with the task text: checkbox (28) and its gap (12).
  details: { paddingLeft: 40, gap: 10 },
});
