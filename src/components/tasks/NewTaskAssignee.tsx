import { StyleSheet, View } from 'react-native';
import { TaskAssigneePicker, type TaskAssigneePickerProps } from './TaskAssigneePicker';

type NewTaskAssigneeProps = Omit<TaskAssigneePickerProps, 'taskMessage'>;

/** The assignee picker under the new-task row, lined up with the task text (Story_002). */
export function NewTaskAssignee(props: NewTaskAssigneeProps) {
  return (
    <View style={styles.container}>
      <TaskAssigneePicker {...props} taskMessage="new task" />
    </View>
  );
}

const styles = StyleSheet.create({
  // Checkbox (26) plus its gap (10).
  container: { paddingLeft: 36, paddingBottom: 8 },
});
