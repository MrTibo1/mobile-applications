import { Redirect } from 'expo-router';
import { AppShell } from '../../src/components/common/AppShell';
import { BottomNavigation } from '../../src/components/common/BottomNavigation';
import { HouseholdHeader } from '../../src/components/household/HouseholdHeader';
import { LoadingState } from '../../src/components/common/LoadingState';
import { PageStack } from '../../src/components/common/PageStack';
import { HouseholdShellProvider, useHouseholdShell } from '../../src/state/HouseholdShellContext';
import { useAuthStore } from '../../src/state/useAuthStore';
import { OfflineNotice } from '../../src/components/common/OfflineNotice';
import { useNetworkStatus } from '../../src/hooks/useNetworkStatus';
import { useTaskNotifications } from '../../src/hooks/useTaskNotifications';

export default function AppLayout() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const authError = useAuthStore((state) => state.authError);
  const user = useAuthStore((state) => state.user);

  if (isLoading) return <LoadingState />;
  if (authError || !isAuthenticated) return <Redirect href="/login" />;

  return (
    <HouseholdShellProvider key={user?.id ?? 'anonymous'} userId={user?.id ?? null}>
      <AuthenticatedShell />
    </HouseholdShellProvider>
  );
}

function AuthenticatedShell() {
  const user = useAuthStore((state) => state.user);
  const { household } = useHouseholdShell();
  const isOnline = useNetworkStatus();
  useTaskNotifications(isOnline);

  return (
    <AppShell
      header={(
        <>
          <HouseholdHeader householdName={household?.name ?? null} userName={user?.name} />
          <OfflineNotice isOnline={isOnline} />
        </>
      )}
      footer={household ? <BottomNavigation /> : null}
    >
      <PageStack />
    </AppShell>
  );
}
