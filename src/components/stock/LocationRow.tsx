import { StyleSheet, View } from 'react-native';
import type { StorageLocation } from '../../services/storageLocationService';
import { DeleteButton } from '../common/DeleteButton';
import { Card } from '../primitives/Card';
import { EditableListText } from '../shopping/EditableListText';

interface LocationRowProps {
  location: StorageLocation;
  disabled?: boolean;
  onRename: (name: string) => Promise<boolean>;
  onDelete: () => void;
}

/** One storage location: tap its name to rename it, or delete it and keep its items (Story_012). */
export function LocationRow({ location, disabled = false, onRename, onDelete }: LocationRowProps) {
  return (
    <Card variant="listItem">
      <View style={styles.row}>
        <EditableListText
          value={location.name}
          accessibilityLabel={`Rename ${location.name}`}
          autoCapitalize="sentences"
          disabled={disabled}
          onCommit={onRename}
        />
        <DeleteButton
          label="Delete"
          confirmTitle={`Delete ${location.name}?`}
          confirmMessage="Items kept here stay in your stock, without a location."
          disabled={disabled}
          onDelete={onDelete}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
