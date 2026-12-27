import { Redirect } from 'expo-router';
import { FormPanel } from '../../src/components/common/FormPanel';
import { PageContainer } from '../../src/components/common/PageContainer';
import { PageHeading } from '../../src/components/common/PageHeading';
import { PageLoadingState } from '../../src/components/common/PageLoadingState';
import { CreateHouseholdForm } from '../../src/components/household/CreateHouseholdForm';
import { ReceiveInvitesPreference } from '../../src/components/household/ReceiveInvitesPreference';
import { useHouseholdShell } from '../../src/state/HouseholdShellContext';

export default function HouseholdScreen() {
  const { household, isLoading } = useHouseholdShell();

  if (isLoading) return <PageLoadingState />;
  if (household) return <Redirect href="/" />;

  return (
    <PageContainer centered safeArea={false}>
      <FormPanel>
        <PageHeading
          title="Set up your household"
          description="Create a household, then invite other people by email."
        />
        <CreateHouseholdForm />
        <ReceiveInvitesPreference />
      </FormPanel>
    </PageContainer>
  );
}
