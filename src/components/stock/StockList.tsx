import { StyleSheet, View } from 'react-native';
import type { StockItem } from '../../services/stockService';
import type { StorageLocation } from '../../services/storageLocationService';
import { MutedText } from '../common/MutedText';
import { Text } from '../primitives/Text';
import { StockItemRow } from './StockItemRow';

interface StockListProps {
  items: StockItem[];
  locations: StorageLocation[];
  disabled?: boolean;
  onEdit: (item: StockItem) => void;
  onAdjust: (item: StockItem, change: number) => Promise<boolean>;
}

interface StockGroup {
  key: string;
  title: string;
  items: StockItem[];
}

/** Groups items by location; items without one come last, in their own group (BR-STOCK-001). */
function groupByLocation(items: StockItem[], locations: StorageLocation[]): StockGroup[] {
  const locationIds = new Set(locations.map((location) => location.id));
  const groups = locations.map((location) => ({
    key: String(location.id),
    title: location.name,
    items: items.filter((item) => item.locationId === location.id),
  }));
  const withoutLocation = items.filter((item) => item.locationId === null || !locationIds.has(item.locationId));
  return [...groups, { key: 'none', title: 'No location', items: withoutLocation }]
    .filter((group) => group.items.length > 0);
}

export function StockList({ items, locations, disabled = false, onEdit, onAdjust }: StockListProps) {
  if (items.length === 0) return <MutedText>No stock yet. Add an item to get started.</MutedText>;

  return groupByLocation(items, locations).map((group) => (
    <View key={group.key} style={styles.group}>
      <Text size="lg" weight="bold">{group.title}</Text>
      {group.items.map((item) => (
        <StockItemRow
          key={item.id}
          item={item}
          disabled={disabled}
          onEdit={() => onEdit(item)}
          onAdjust={(change) => onAdjust(item, change)}
        />
      ))}
    </View>
  ));
}

const styles = StyleSheet.create({
  group: { gap: 0 },
});
