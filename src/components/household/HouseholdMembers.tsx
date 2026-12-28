import { StyleSheet, View } from 'react-native';
import type { HouseholdMember } from '../../services/householdService';
import { Avatar } from '../primitives/Avatar';
import { Card } from '../primitives/Card';
import { Text } from '../primitives/Text';

interface HouseholdMembersProps {
  members: HouseholdMember[];
  currentUserId: string;
}

export function HouseholdMembers({ members, currentUserId }: HouseholdMembersProps) {
  return (
    <Card>
      <View style={styles.container}>
        <View style={styles.heading}>
          <Text size="lg" weight="bold">Members</Text>
          <Text size="sm" tone="muted">{members.length}</Text>
        </View>
        {members.map((member) => {
          const isCurrentUser = member.id === currentUserId;
          return (
            <View key={member.id} style={styles.member}>
              <Avatar name={member.name} />
              <View style={styles.memberInfo}>
                <Text weight="medium">{member.name}{isCurrentUser ? ' (you)' : ''}</Text>
                <Text size="sm" tone="muted">{member.isOwner ? 'Household owner' : 'Member'}</Text>
              </View>
            </View>
          );
        })}
        {members.length === 0 ? <Text size="sm" tone="muted">No members found.</Text> : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  member: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  memberInfo: { flex: 1, gap: 2 },
});
