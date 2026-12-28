import { useUsernameForm } from '../../hooks/useUsernameForm';
import { FeedbackMessage } from '../common/FeedbackMessage';
import { MutedText } from '../common/MutedText';
import { StyledButton } from '../common/StyledButton';
import { Card } from '../primitives/Card';
import { InputField } from '../primitives/InputField';
import { Text } from '../primitives/Text';

interface UsernameFormProps {
  userId: string;
}

/** Lets the signed-in user change the name their household sees. */
export function UsernameForm({ userId }: UsernameFormProps) {
  const { username, notice, error, isBusy, canEdit, changeUsername, handleSave } = useUsernameForm(userId);

  return (
    <Card>
      <Text size="lg" weight="bold">Change username</Text>
      <MutedText size="sm">This is the name your household sees.</MutedText>
      <InputField
        label="Username"
        value={username}
        onChangeText={changeUsername}
        placeholder="At least 5 characters"
        autoComplete="username"
        autoCorrect={false}
        maxLength={40}
        editable={canEdit && !isBusy}
        returnKeyType="done"
        onSubmitEditing={() => { void handleSave(); }}
      />
      <FeedbackMessage message={error} />
      <FeedbackMessage message={notice} tone="success" />
      <StyledButton
        label="Save username"
        onPress={() => { void handleSave(); }}
        isLoading={isBusy}
        disabled={!canEdit}
      />
    </Card>
  );
}
