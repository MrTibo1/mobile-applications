import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StyledButton } from '../common/StyledButton';
import { InputField } from '../primitives/InputField';

interface NewLocationFormProps {
  disabled?: boolean;
  /** Saves the location and returns whether that worked; the typed name is kept when it did not. */
  onAdd: (name: string) => Promise<boolean>;
}

/** Adds a storage location to the household (Story_007). */
export function NewLocationForm({ disabled = false, onAdd }: NewLocationFormProps) {
  const [name, setName] = useState('');

  const submit = async () => {
    if (await onAdd(name)) setName('');
  };

  return (
    <View style={styles.form}>
      <InputField
        label="New location"
        value={name}
        onChangeText={setName}
        placeholder="For example, Fridge"
        autoCapitalize="sentences"
        editable={!disabled}
        returnKeyType="done"
        onSubmitEditing={() => void submit()}
      />
      <StyledButton label="Add location" variant="secondary" disabled={disabled} onPress={() => void submit()} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 10 },
});
