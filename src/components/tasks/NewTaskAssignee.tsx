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
  // Card padding (14), checkbox (28) and its gap (12).
  container: { paddingLeft: 54, paddingBottom: 8 },
});
