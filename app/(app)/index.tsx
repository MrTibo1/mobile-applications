import { FeedbackMessage } from '../../src/components/common/FeedbackMessage';
import { PageContainer } from '../../src/components/common/PageContainer';
import { PageHeading } from '../../src/components/common/PageHeading';
import { PageLoadingState } from '../../src/components/common/PageLoadingState';
import { CreateHouseholdForm } from '../../src/components/household/CreateHouseholdForm';
import { HouseholdInvitationList } from '../../src/components/household/HouseholdInvitationList';
import { HouseholdMembers } from '../../src/components/household/HouseholdMembers';
import { HouseholdOwnerCard } from '../../src/components/household/HouseholdOwnerCard';
import { InviteMemberCard } from '../../src/components/household/InviteMemberCard';
import { LeaveHouseholdCard } from '../../src/components/household/LeaveHouseholdCard';
import { ReceiveInvitesPreference } from '../../src/components/household/ReceiveInvitesPreference';
import { Card } from '../../src/components/primitives/Card';
import { Text } from '../../src/components/primitives/Text';
import { useHouseholdOverviewController } from '../../src/hooks/useHouseholdOverviewController';
import { useAuthStore } from '../../src/state/useAuthStore';

export default function HouseholdOverviewScreen() {
  const user = useAuthStore((state) => state.user);
  const {
    household,
    isOnline,
    members,
    invites,
    isLoading,
    workingInviteId,
    error,
    handleInviteResponse,
  } = useHouseholdOverviewController();

  if (isLoading) return <PageLoadingState />;
  if (!user) {
    return (
      <PageContainer safeArea={false}>
        <FeedbackMessage message={error || 'Household details are unavailable.'} />
      </PageContainer>
    );
  }

  const ownerName = members.find((member) => member.isOwner)?.name
    ?? (household?.ownerId === user.id ? user.name : 'Owner unavailable');

  return (
    <PageContainer safeArea={false}>
      <PageHeading
        title={household ? 'Household overview' : 'Welcome'}
        description={household
          ? `Welcome, ${user.name}. Here is your household at a glance.`
          : `Welcome, ${user.name}.`}
      />
      <FeedbackMessage message={error} />
      <HouseholdInvitationList
        invites={invites}
        workingInviteId={workingInviteId}
        disabled={!isOnline}
        onRespond={(invite, isAccepted) => { void handleInviteResponse(invite, isAccepted); }}
      />
      {household ? (
        <>
          <HouseholdOwnerCard name={ownerName} />
          <InviteMemberCard />
          <HouseholdMembers members={members} currentUserId={user.id} />
          <LeaveHouseholdCard />
        </>
      ) : (
        <>
          <Card>
            <Text size="lg" weight="bold">Create a household</Text>
            <CreateHouseholdForm />
          </Card>
          <Card>
            <ReceiveInvitesPreference />
          </Card>
        </>
      )}
    </PageContainer>
  );
}
