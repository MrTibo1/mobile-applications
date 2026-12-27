import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { StorageLocation } from '../../services/storageLocationService';
import { Text } from '../primitives/Text';
import { NewLocationForm } from './NewLocationForm';
import { colors } from '../../theme/colors';

interface LocationPickerProps {
  locations: StorageLocation[];
  selectedId: number | null;
  disabled?: boolean;
  onSelect: (locationId: number | null) => void;
  onAddLocation: (name: string) => Promise<boolean>;
}

interface LocationChipProps {
  label: string;
  isSelected: boolean;
  disabled: boolean;
  onPress: () => void;
}

function LocationChip({ label, isSelected, disabled, onPress }: LocationChipProps) {
  return (
    <Pressable
      style={[styles.chip, isSelected && styles.selectedChip, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected, disabled }}
    >
      <Text size="sm" weight="medium" tone={isSelected ? 'inverse' : 'secondary'}>{label}</Text>
    </Pressable>
  );
}

/** Chooses where an item is kept, or nowhere, and can add a missing location on the spot (Story_007). */
export function LocationPicker({
  locations,
  selectedId,
  disabled = false,
  onSelect,
  onAddLocation,
}: LocationPickerProps) {
  const [isAdding, setIsAdding] = useState(false);

  const addLocation = async (name: string) => {
    const isAdded = await onAddLocation(name);
    if (isAdded) setIsAdding(false);
    return isAdded;
  };

  return (
    <View style={styles.container}>
      <Text size="sm" weight="medium">Location</Text>
      <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Location">
        <LocationChip
          label="No location"
          isSelected={selectedId === null}
          disabled={disabled}
          onPress={() => onSelect(null)}
        />
        {locations.map((location) => (
          <LocationChip
            key={location.id}
            label={location.name}
            isSelected={selectedId === location.id}
            disabled={disabled}
            onPress={() => onSelect(location.id)}
          />
        ))}
      </View>
      {isAdding ? <NewLocationForm disabled={disabled} onAdd={addLocation} /> : (
        <Pressable
          style={[styles.addButton, disabled && styles.disabled]}
          onPress={() => setIsAdding(true)}
          disabled={disabled}
          accessibilityRole="button"
        >
          <Text size="sm" weight="medium" tone="primary">+ New location</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 999, backgroundColor: colors.neutralSoft },
  selectedChip: { backgroundColor: colors.primary },
  addButton: { minHeight: 40, alignSelf: 'flex-start', justifyContent: 'center' },
  disabled: { opacity: 0.6 },
});
