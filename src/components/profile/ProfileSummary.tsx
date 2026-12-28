import { StyleSheet, View } from 'react-native';
import type { User } from '../../types/User';
import { MutedText } from '../common/MutedText';
import { Avatar } from '../primitives/Avatar';
import { Card } from '../primitives/Card';
import { Text } from '../primitives/Text';

interface ProfileSummaryProps {
  user: User;
}

/** The signed-in user's initials, name and email address. */
export function ProfileSummary({ user }: ProfileSummaryProps) {
  return (
    <Card>
      <View style={styles.row}>
        <Avatar name={user.name} size="lg" />
        <View style={styles.details}>
          <Text size="lg" weight="bold">{user.name}</Text>
          <MutedText>{user.email}</MutedText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  details: { flex: 1, minWidth: 0 },
});
