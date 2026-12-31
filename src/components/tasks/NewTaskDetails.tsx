import { StyleSheet, View } from 'react-native';
import type { RepeatInterval } from '../../utils/repeat';
import { TaskAssigneePicker, type TaskAssigneePickerProps } from './TaskAssigneePicker';
import { TaskRepeatPicker } from './TaskRepeatPicker';

interface NewTaskDetailsProps extends Omit<TaskAssigneePickerProps, 'taskMessage' | 'onChange'> {
  repeatInterval: RepeatInterval | null;
  onAssigneeChange: (assigneeId: string | null) => void;
  onRepeatChange: (interval: RepeatInterval | null) => void;
}

/** The assignee and repeat choices under the new-task row, lined up with the task text (Story_002). */
export function NewTaskDetails({ repeatInterval, onAssigneeChange, onRepeatChange, ...assignee }: NewTaskDetailsProps) {
  return (
    <View style={styles.container}>
      <TaskAssigneePicker {...assignee} taskMessage="new task" onChange={onAssigneeChange} />
      <TaskRepeatPicker value={repeatInterval} disabled={assignee.disabled} onChange={onRepeatChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Card padding (14), checkbox (28) and its gap (12).
  container: { gap: 8, paddingLeft: 54, paddingBottom: 8 },
});
