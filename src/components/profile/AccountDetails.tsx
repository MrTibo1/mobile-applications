import { StyleSheet, View } from 'react-native';
import type { Household } from '../../services/householdService';
import type { User } from '../../types/User';
import { MutedText } from '../common/MutedText';
import { Card } from '../primitives/Card';
import { Text } from '../primitives/Text';

interface AccountDetailsProps {
  user: User;
  household: Household | null;
}

interface DetailProps {
  label: string;
  value: string;
}

function Detail({ label, value }: DetailProps) {
  return (
    <View>
      <MutedText size="sm">{label}</MutedText>
      <Text weight="medium">{value}</Text>
    </View>
  );
}

function describeRole(user: User, household: Household | null): string {
  if (!household) return 'None';
  return household.ownerId === user.id ? 'Owner' : 'Member';
}

/** Account information that cannot be changed here. */
export function AccountDetails({ user, household }: AccountDetailsProps) {
  return (
    <Card>
      <Text size="lg" weight="bold">Account</Text>
      <View style={styles.details}>
        <Detail label="Email" value={user.email} />
        <Detail label="Household" value={household?.name ?? 'No household yet'} />
        <Detail label="Role" value={describeRole(user, household)} />
        <Detail label="Account created" value={new Date(user.createdAt).toLocaleDateString()} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  details: { gap: 12 },
});
