import { router } from 'expo-router';
import { FeedbackMessage } from '../src/components/common/FeedbackMessage';
import { FormPanel } from '../src/components/common/FormPanel';
import { LinkPrompt } from '../src/components/common/LinkPrompt';
import { PageContainer } from '../src/components/common/PageContainer';
import { PageHeading } from '../src/components/common/PageHeading';
import { StyledButton } from '../src/components/common/StyledButton';
import { InputField } from '../src/components/primitives/InputField';
import { useAuthStore } from '../src/state/useAuthStore';
import { getErrorMessage } from '../src/utils/errors';
import { useState } from 'react';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, isLoading, authError } = useAuthStore();

  const handleLogin = async () => {
    setError('');
    try {
      await login(email.trim(), password);
      router.replace('/');
    } catch (loginError) {
      setError(getErrorMessage(loginError, 'Unable to log in.'));
    }
  };

  return (
    <PageContainer centered>
      <FormPanel>
        <PageHeading title="Welcome back" description="Log in to manage your household." centered />
        <FeedbackMessage message={authError ?? error} />
        <InputField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoComplete="email"
          testID="email-input"
        />
        <InputField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
          autoComplete="current-password"
          testID="password-input"
        />
        <StyledButton label="Log in" onPress={handleLogin} isLoading={isLoading} testID="login-button" />
        <LinkPrompt question="New here?" linkLabel="Create an account" href="/register" />
      </FormPanel>
    </PageContainer>
  );
}
