import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StyledButton } from '../common/StyledButton';
import { InputField } from '../primitives/InputField';

interface BarcodeNumberFormProps {
  disabled?: boolean;
  onSubmit: (barcode: string) => void;
}

/** Typing a barcode number: works on every device, with or without a camera (Story_008). */
export function BarcodeNumberForm({ disabled = false, onSubmit }: BarcodeNumberFormProps) {
  const [barcode, setBarcode] = useState('');

  return (
    <View style={styles.form}>
      <InputField
        label="Or type the barcode number"
        value={barcode}
        onChangeText={setBarcode}
        placeholder="For example, 5410013108009"
        keyboardType="number-pad"
        editable={!disabled}
        returnKeyType="search"
        onSubmitEditing={() => onSubmit(barcode)}
      />
      <StyledButton label="Find product" variant="secondary" disabled={disabled} onPress={() => onSubmit(barcode)} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 10 },
});
