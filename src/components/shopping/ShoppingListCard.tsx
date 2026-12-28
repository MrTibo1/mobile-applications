import { StyleSheet, View } from 'react-native';
import type { ShoppingListSummary } from '../../services/shoppingService';
import { IconBadge } from '../common/IconBadge';
import { Card } from '../primitives/Card';
import { Icon } from '../primitives/Icon';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';

interface ShoppingListCardProps {
  list: ShoppingListSummary;
  onPress: () => void;
}

/** The first items of a list on one line, for example "Milk, Bread…". */
function describeItems({ preview, hasMoreItems }: ShoppingListSummary): string {
  if (preview.length === 0) return 'No entries yet.';
  return `${preview.join(', ')}${hasMoreItems ? '…' : ''}`;
}

export function ShoppingListCard({ list, onPress }: ShoppingListCardProps) {
  return (
    <Card onPress={onPress} variant="listItem">
      <View style={styles.row}>
        <IconBadge name="cart-outline" />
        <View style={styles.details}>
          <View style={styles.titleRow}>
            <Text size="lg" weight="bold" style={styles.title}>{list.title}</Text>
            <Text size="sm" weight="medium" tone="primary">{list.itemCount} {list.itemCount === 1 ? 'item' : 'items'}</Text>
          </View>
          <Text tone="muted" numberOfLines={2}>{describeItems(list)}</Text>
          <Text size="sm" tone="muted">
            Updated by {list.updatedByName} · {new Date(list.updatedAt).toLocaleString()}
          </Text>
        </View>
        <Icon name="chevron-forward" size={18} color={colors.textMuted} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  details: { flex: 1, minWidth: 0, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { flex: 1 },
});
