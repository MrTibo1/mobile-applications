import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useOnlineAction } from '../../hooks/useOnlineAction';
import { createHousehold } from '../../services/householdService';
import { useHouseholdShell } from '../../state/HouseholdShellContext';
import { useAuthStore } from '../../state/useAuthStore';
import { FeedbackMessage } from '../common/FeedbackMessage';
import { StyledButton } from '../common/StyledButton';
import { InputField } from '../primitives/InputField';

/** Creates a household and makes it the current one; the page reacts to that change. */
export function CreateHouseholdForm() {
  const user = useAuthStore((state) => state.user);
  const { setHousehold } = useHouseholdShell();
  const { isOnline, isBusy, error, run } = useOnlineAction();
  const [name, setName] = useState('');

  const handleCreate = async () => {
    if (!user) return;
    await run(async () => setHousehold(await createHousehold(name, user.id)), 'Unable to create household.');
  };

  return (
    <View style={styles.form}>
      <InputField
        label="Household name"
        value={name}
        onChangeText={setName}
        editable={isOnline}
        placeholder="My household"
        maxLength={80}
      />
      <StyledButton
        label="Create household"
        onPress={() => { void handleCreate(); }}
        isLoading={isBusy}
        disabled={!isOnline}
      />
      <FeedbackMessage message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 14 },
});
