import { useEffect, useState } from 'react';
import { Switch, StyleSheet, View } from 'react-native';
import { getReceiveInvitesPreference, setReceiveInvitesPreference } from '../../services/householdService';
import { reportNetworkFailure } from '../../hooks/useNetworkStatus';
import { useOnlineAction } from '../../hooks/useOnlineAction';
import { getErrorMessage } from '../../utils/errors';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';

export function ReceiveInvitesPreference() {
  const { isOnline, isBusy, error, setError, run } = useOnlineAction();
  const [enabled, setEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void getReceiveInvitesPreference()
      .then((preference) => {
        if (active) setEnabled(preference);
      })
      .catch((loadError: unknown) => {
        reportNetworkFailure(loadError);
        if (active) setError(getErrorMessage(loadError, 'Unable to load invite preferences.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, [setError]);

  const handleChange = async (value: boolean) => {
    setEnabled(value);
    const isSaved = await run(() => setReceiveInvitesPreference(value), 'Unable to update invite preferences.');
    if (!isSaved) setEnabled(!value);
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.copy}>
          <Text weight="bold">Receive household invitations</Text>
          <Text size="sm" tone="muted">You can change this setting at any time.</Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={handleChange}
          disabled={isLoading || isBusy || !isOnline}
          accessibilityLabel="Receive household invitations"
          trackColor={{ false: colors.switchOff, true: colors.switchOn }}
          thumbColor={enabled ? colors.primary : colors.switchThumbOff}
        />
      </View>
      {error ? <Text size="sm" tone="danger">{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  copy: { flex: 1, gap: 4 },
});
