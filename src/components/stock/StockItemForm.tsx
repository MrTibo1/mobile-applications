import { StyleSheet, View } from 'react-native';
import type { StorageLocation } from '../../services/storageLocationService';
import type { StockItemFormValues } from '../../utils/stockItemForm';
import { FeedbackMessage } from '../common/FeedbackMessage';
import { StyledButton } from '../common/StyledButton';
import { InputField } from '../primitives/InputField';
import { LocationPicker } from './LocationPicker';

interface StockItemFormProps {
  values: StockItemFormValues;
  locations: StorageLocation[];
  submitLabel: string;
  error: string;
  isSaving: boolean;
  disabled?: boolean;
  onChange: (changes: Partial<StockItemFormValues>) => void;
  onAddLocation: (name: string) => Promise<boolean>;
  onSubmit: () => void;
}

/** All fields of a stock item, used for adding (Story_005) and editing (Story_006). */
export function StockItemForm({
  values,
  locations,
  submitLabel,
  error,
  isSaving,
  disabled = false,
  onChange,
  onAddLocation,
  onSubmit,
}: StockItemFormProps) {
  const isDisabled = disabled || isSaving;

  return (
    <View style={styles.form}>
      <InputField
        label="Name"
        value={values.name}
        onChangeText={(name) => onChange({ name })}
        placeholder="For example, Milk"
        autoCapitalize="sentences"
        editable={!isDisabled}
      />
      <View style={styles.fieldRow}>
        <View style={styles.field}>
          <InputField
            label="Quantity"
            value={values.quantity}
            onChangeText={(quantity) => onChange({ quantity })}
            keyboardType="decimal-pad"
            editable={!isDisabled}
          />
        </View>
        <View style={styles.field}>
          <InputField
            label="Unit (optional)"
            value={values.unit}
            onChangeText={(unit) => onChange({ unit })}
            placeholder="pcs, l, jar"
            editable={!isDisabled}
          />
        </View>
      </View>
      <InputField
        label="Minimum quantity (optional)"
        value={values.minimumQuantity}
        onChangeText={(minimumQuantity) => onChange({ minimumQuantity })}
        placeholder="Marked as low below this"
        keyboardType="decimal-pad"
        editable={!isDisabled}
      />
      <InputField
        label="Barcode (optional)"
        value={values.barcode}
        onChangeText={(barcode) => onChange({ barcode })}
        keyboardType="number-pad"
        editable={!isDisabled}
      />
      <LocationPicker
        locations={locations}
        selectedId={values.locationId}
        disabled={isDisabled}
        onSelect={(locationId) => onChange({ locationId })}
        onAddLocation={onAddLocation}
      />
      <FeedbackMessage message={error} />
      <StyledButton label={submitLabel} isLoading={isSaving} disabled={disabled} onPress={onSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  fieldRow: { flexDirection: 'row', gap: 12 },
  field: { flex: 1, minWidth: 0 },
});
