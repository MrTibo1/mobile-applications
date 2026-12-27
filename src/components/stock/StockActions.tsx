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
      <StyledButton label="Scan barcode" disabled={!isOnline} onPress={onScan} />
      <StyledButton label="Add item" variant="secondary" disabled={!isOnline} onPress={onAddItem} />
      <StyledButton label="Locations" variant="secondary" disabled={!isOnline} onPress={onManageLocations} />
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
