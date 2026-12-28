import { StyleSheet, View } from 'react-native';
import { IconBadge } from '../common/IconBadge';
import { Card } from '../primitives/Card';
import { Text } from '../primitives/Text';

interface HouseholdOwnerCardProps {
  name: string;
}

export function HouseholdOwnerCard({ name }: HouseholdOwnerCardProps) {
  return (
    <Card>
      <View style={styles.content}>
        <IconBadge name="person" />
        <View style={styles.details}>
          <Text size="sm" tone="muted">Household owner</Text>
          <Text size="lg" weight="bold">{name}</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  details: { flex: 1, gap: 2 },
});
