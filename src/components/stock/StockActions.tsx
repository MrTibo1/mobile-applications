import { StyleSheet, View } from 'react-native';
import { StyledButton } from '../common/StyledButton';

interface StockActionsProps {
  isOnline: boolean;
  onScan: () => void;
  onAddItem: () => void;
  onManageLocations: () => void;
}

/** The main actions above the stock list. */
export function StockActions({ isOnline, onScan, onAddItem, onManageLocations }: StockActionsProps) {
  return (
    <View style={styles.actions}>
      <StyledButton label="Scan barcode" icon="barcode-outline" disabled={!isOnline} onPress={onScan} />
      <View style={styles.row}>
        <View style={styles.half}>
          <StyledButton label="Add item" icon="add" variant="secondary" disabled={!isOnline} onPress={onAddItem} />
        </View>
        <View style={styles.half}>
          <StyledButton label="Locations" icon="location-outline" variant="secondary" disabled={!isOnline} onPress={onManageLocations} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { gap: 10 },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
});
