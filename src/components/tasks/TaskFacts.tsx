import { StyleSheet, View } from 'react-native';
import type { HouseholdTask } from '../../services/taskService';
import { describeRepeat } from '../../utils/repeat';
import { Icon, type IconName } from '../primitives/Icon';
import { Text } from '../primitives/Text';
import { TaskDueBadge } from './TaskDueBadge';
import { colors } from '../../theme/colors';

interface FactProps {
  icon: IconName;
  label: string;
}

function Fact({ icon, label }: FactProps) {
  return (
    <View style={styles.fact}>
      <Icon name={icon} size={14} color={colors.textMuted} />
      <Text size="sm" tone="muted">{label}</Text>
    </View>
  );
}

/** When a task is due, who does it and how often it repeats, on one line. */
export function TaskFacts({ task }: { task: HouseholdTask }) {
  if (!task.deadline && !task.assignedToName && !task.repeatInterval) return null;

  return (
    <View style={styles.row}>
      <TaskDueBadge deadline={task.deadline} isCompleted={task.isCompleted} />
      {task.assignedToName ? <Fact icon="person-outline" label={task.assignedToName} /> : null}
      {task.repeatInterval ? <Fact icon="repeat" label={describeRepeat(task.repeatInterval)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 4 },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
