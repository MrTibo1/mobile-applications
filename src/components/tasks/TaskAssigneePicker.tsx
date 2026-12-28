import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { HouseholdMember } from '../../services/householdService';
import { Icon } from '../primitives/Icon';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

export interface TaskAssigneePickerProps {
  /** Household members the task can be assigned to. */
  members: HouseholdMember[];
  /** Id of the current assignee, or null when the task is unassigned. */
  assigneeId: string | null;
  /** Display name of the current assignee, or null when the task is unassigned. */
  assigneeName: string | null;
  /** Name of the task, used in accessibility labels. */
  taskMessage: string;
  /** Disables changing the assignee (for example while offline). The current assignee stays visible. */
  disabled?: boolean;
  /** Called with the chosen member id, or null to clear the assignee. */
  onChange: (assigneeId: string | null) => void;
}

const UNASSIGNED_LABEL = 'Unassigned';

/**
 * Shows who a task is assigned to and lets a household member change it.
 *
 * Story_001 (BR-ASSIGN-007): displays "Assigned to <name>" or "Unassigned".
 * Tapping it expands the options inline, below the text: every household member plus "Unassigned"
 * (CAP-001, CAP-002). The options are part of the card layout, not a floating menu, so later
 * elements cannot cover them. Nothing opens when `disabled`, but the current assignee stays visible.
 */
export function TaskAssigneePicker({
  members,
  assigneeId,
  assigneeName,
  taskMessage,
  disabled = false,
  onChange,
}: TaskAssigneePickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const choose = (chosenId: string | null) => {
    setIsOpen(false);
    if (chosenId !== assigneeId) onChange(chosenId);
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => setIsOpen((current) => !current)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`Assignee for ${taskMessage}`}
        accessibilityHint="Choose who this task is assigned to"
        accessibilityState={{ expanded: isOpen }}
        style={[styles.trigger, disabled && styles.disabled]}
      >
        <Icon name="person-outline" size={16} color={assigneeName ? colors.primary : colors.textMuted} />
        <Text size="sm" tone={assigneeName ? 'primary' : 'muted'} weight={assigneeName ? 'medium' : 'normal'}>
          {assigneeName ? `Assigned to ${assigneeName}` : UNASSIGNED_LABEL}
        </Text>
      </Pressable>
      {isOpen && !disabled ? (
        <View style={styles.options} accessibilityRole="menu">
          {members.map((member) => (
            <Pressable
              key={member.id}
              onPress={() => choose(member.id)}
              accessibilityRole="menuitem"
              accessibilityState={{ selected: member.id === assigneeId }}
              style={styles.option}
            >
              <Text size="sm" weight={member.id === assigneeId ? 'bold' : 'normal'}>{member.name}</Text>
            </Pressable>
          ))}
          <Pressable
            onPress={() => choose(null)}
            accessibilityRole="menuitem"
            accessibilityState={{ selected: assigneeId === null }}
            style={styles.option}
          >
            <Text size="sm" weight={assigneeId === null ? 'bold' : 'normal'}>{UNASSIGNED_LABEL}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: 'stretch', gap: 4 },
  trigger: { minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 6 },
  disabled: { opacity: 0.7 },
  options: { borderRadius: radius.sm, backgroundColor: colors.primarySoft, paddingVertical: 2 },
  option: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 10 },
});
