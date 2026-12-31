import { router } from 'expo-router';
import { BackButton } from '../../src/components/common/BackButton';
import { PageContainer } from '../../src/components/common/PageContainer';
import { PageHeading } from '../../src/components/common/PageHeading';
import { PageLoadingState } from '../../src/components/common/PageLoadingState';
import { ReceiveInvitesPreference } from '../../src/components/household/ReceiveInvitesPreference';
import { Card } from '../../src/components/primitives/Card';
import { AccountDetails } from '../../src/components/profile/AccountDetails';
import { ProfileSummary } from '../../src/components/profile/ProfileSummary';
import { UsernameForm } from '../../src/components/profile/UsernameForm';
import { TaskNotificationsPreference } from '../../src/components/tasks/TaskNotificationsPreference';
import { useHouseholdShell } from '../../src/state/HouseholdShellContext';
import { useAuthStore } from '../../src/state/useAuthStore';

export default function SettingsScreen() {
  const user = useAuthStore((state) => state.user);
  const { household, isLoading } = useHouseholdShell();

  if (isLoading || !user) return <PageLoadingState />;

  return (
    <PageContainer safeArea={false}>
      <BackButton label="Overview" onPress={() => router.replace('/')} />
      <PageHeading title="Settings" />
      <ProfileSummary user={user} />
      <UsernameForm userId={user.id} />
      <AccountDetails user={user} household={household} />
      <TaskNotificationsPreference />
      <Card>
        <ReceiveInvitesPreference />
      </Card>
    </PageContainer>
  );
}
