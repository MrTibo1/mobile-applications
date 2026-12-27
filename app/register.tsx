import { useState } from 'react';
import { FeedbackMessage } from '../src/components/common/FeedbackMessage';
import { FormPanel } from '../src/components/common/FormPanel';
import { LinkPrompt } from '../src/components/common/LinkPrompt';
import { PageContainer } from '../src/components/common/PageContainer';
import { PageHeading } from '../src/components/common/PageHeading';
import { StyledButton } from '../src/components/common/StyledButton';
import { InputField } from '../src/components/primitives/InputField';
import { useOnlineAction } from '../src/hooks/useOnlineAction';
import { register } from '../src/services/authService';

const MIN_USERNAME_LENGTH = 5;
const MIN_PASSWORD_LENGTH = 6;

export default function RegisterScreen() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const { isBusy, error, run } = useOnlineAction();

  const handleRegister = async () => {
    setMessage('');
    await run(async () => {
      if (username.trim().length < MIN_USERNAME_LENGTH) {
        throw new Error(`Username must be at least ${MIN_USERNAME_LENGTH} characters.`);
      }
      if (password.length < MIN_PASSWORD_LENGTH) {
        throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      }
      await register(email.trim(), password, username);
      setMessage('Check your E-mail for a confirmation message');
    }, 'Unable to create account.');
  };

  return (
    <PageContainer centered>
      <FormPanel>
        <PageHeading title="Create your account" description="Start organizing your household together." centered />
        <FeedbackMessage message={error} />
        <FeedbackMessage message={message} tone="success" />
        <InputField
          label="Username"
          value={username}
          onChangeText={setUsername}
          placeholder="At least 5 characters"
          autoComplete="username"
        />
        <InputField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoComplete="email"
        />
        <InputField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="At least 6 characters"
          secureTextEntry
          autoComplete="new-password"
        />
        <StyledButton label="Create account" onPress={handleRegister} isLoading={isBusy} />
        <LinkPrompt question="Already registered?" linkLabel="Log in" href="/login" />
      </FormPanel>
    </PageContainer>
  );
}
