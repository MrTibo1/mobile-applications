import { useState } from 'react';
import { useOnlineAction } from '../../hooks/useOnlineAction';
import { inviteHouseholdMember } from '../../services/householdService';
import { FeedbackMessage } from '../common/FeedbackMessage';
import { StyledButton } from '../common/StyledButton';
import { Card } from '../primitives/Card';
import { InputField } from '../primitives/InputField';
import { Text } from '../primitives/Text';

/** Sends an invitation to join the household by email. */
export function InviteMemberCard() {
  const { isOnline, isBusy, error, run } = useOnlineAction();
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');

  const handleInvite = async () => {
    setNotice('');
    await run(async () => {
      await inviteHouseholdMember(email);
      setEmail('');
      setNotice('Invitation sent.');
    }, 'Unable to send invitation.');
  };

  return (
    <Card>
      <Text size="lg" weight="bold">Invite someone to your household</Text>
      <Text size="sm" tone="muted">Send a household invitation to their email address.</Text>
      <InputField
        label="Email address"
        value={email}
        onChangeText={setEmail}
        editable={isOnline}
        placeholder="name@example.com"
        keyboardType="email-address"
        autoComplete="email"
        autoCorrect={false}
      />
      <FeedbackMessage message={error} />
      <FeedbackMessage message={notice} tone="success" />
      <StyledButton
        label="Send invitation"
        icon="mail-outline"
        onPress={() => { void handleInvite(); }}
        isLoading={isBusy}
        disabled={!isOnline}
      />
    </Card>
  );
}
