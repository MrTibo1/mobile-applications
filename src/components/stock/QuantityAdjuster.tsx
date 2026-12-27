import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { getErrorMessage } from '../../utils/errors';
import { parseAmount } from '../../utils/quantity';
import { StyledButton } from '../common/StyledButton';
import { InputField } from '../primitives/InputField';

interface QuantityAdjusterProps {
  unit: string | null;
  disabled?: boolean;
  /** Receives a positive change for "Add" and a negative one for "Use"; returns whether it was saved. */
  onAdjust: (change: number) => Promise<boolean>;
}

/** Asks for an amount to add to or use from a stock item (Story_006, DEC-003). */
export function QuantityAdjuster({ unit, disabled = false, onAdjust }: QuantityAdjusterProps) {
  const [amountText, setAmountText] = useState('1');
  const [error, setError] = useState('');

  const submit = async (direction: 1 | -1) => {
    try {
      const amount = parseAmount(amountText, 'Amount');
      setError('');
      if (await onAdjust(direction * amount)) setAmountText('1');
      else setError('Not saved. The reason is at the top of the page.');
    } catch (amountError) {
      setError(getErrorMessage(amountError, 'Amount: enter a number above zero.'));
    }
  };

  return (
    <View style={styles.container}>
      <InputField
        label={unit ? `Amount (${unit})` : 'Amount'}
        value={amountText}
        onChangeText={setAmountText}
        error={error}
        editable={!disabled}
        keyboardType="decimal-pad"
        selectTextOnFocus
      />
      <View style={styles.actions}>
        <View style={styles.action}>
          <StyledButton label="Use" variant="secondary" disabled={disabled} onPress={() => void submit(-1)} />
        </View>
        <View style={styles.action}>
          <StyledButton label="Add" disabled={disabled} onPress={() => void submit(1)} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1 },
});
