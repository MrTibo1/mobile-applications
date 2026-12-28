import { useState } from 'react';
import { router, type Href } from 'expo-router';
import { useOnlineAction } from '../../hooks/useOnlineAction';
import { leaveHousehold } from '../../services/householdService';
import { useHouseholdShell } from '../../state/HouseholdShellContext';
import { FeedbackMessage } from '../common/FeedbackMessage';
import { StyledButton } from '../common/StyledButton';
import { Card } from '../primitives/Card';
import { Text } from '../primitives/Text';

/** Leaves the household. The last member is warned first, because everything is deleted with it. */
export function LeaveHouseholdCard() {
  const { setHousehold } = useHouseholdShell();
  const { isOnline, isBusy, error, run } = useOnlineAction();
  const [isWarningVisible, setIsWarningVisible] = useState(false);

  const handleLeave = async (isDeleteConfirmed: boolean) => {
    await run(async () => {
      const hasLeft = await leaveHousehold(isDeleteConfirmed);
      if (hasLeft) {
        setHousehold(null);
        router.replace('/(app)/household' as Href);
        return;
      }
      if (isDeleteConfirmed) throw new Error('Unable to delete the household. Please try again.');
      setIsWarningVisible(true);
    }, 'Unable to leave household.');
  };

  return (
    <Card>
      <Text size="lg" weight="bold">Leave household</Text>
      <Text size="sm" tone="muted">Leave this household and its shared lists and tasks.</Text>
      <FeedbackMessage message={error} />
      <StyledButton
        label="Leave household"
        onPress={() => { void handleLeave(false); }}
        variant="secondary"
        isLoading={isBusy}
        disabled={!isOnline}
      />
      {isWarningVisible ? (
        <Card variant="warning">
          <Text weight="bold">You are the last household member</Text>
          <Text tone="muted">
            Leaving will permanently delete this household, its tasks, shopping lists and items, stock, and invitations.
            This cannot be undone.
          </Text>
          <StyledButton
            label="Cancel"
            onPress={() => setIsWarningVisible(false)}
            variant="secondary"
            disabled={isBusy}
          />
          <StyledButton
            label="Leave & delete"
            variant="danger"
            onPress={() => { void handleLeave(true); }}
            isLoading={isBusy}
            disabled={!isOnline}
          />
        </Card>
      ) : null}
    </Card>
  );
}
