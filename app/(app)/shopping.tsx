import { router, type Href } from 'expo-router';
import { FeedbackMessage } from '../../src/components/common/FeedbackMessage';
import { ListGroup } from '../../src/components/common/ListGroup';
import { MutedText } from '../../src/components/common/MutedText';
import { PageContainer } from '../../src/components/common/PageContainer';
import { PageHeading } from '../../src/components/common/PageHeading';
import { PageLoadingState } from '../../src/components/common/PageLoadingState';
import { ShoppingEntryDialog } from '../../src/components/shopping/ShoppingEntryDialog';
import { ShoppingListCard } from '../../src/components/shopping/ShoppingListCard';
import { ShoppingSectionHeader } from '../../src/components/shopping/ShoppingSectionHeader';
import { useShoppingListsController } from '../../src/hooks/useShoppingListsController';
import { useAuthStore } from '../../src/state/useAuthStore';

export default function ShoppingListsScreen() {
  const user = useAuthStore((state) => state.user);
  const {
    household,
    lists,
    newTitle,
    isOnline,
    isLoading,
    isBusy,
    error,
    openDialog,
    closeDialog,
    changeTitle,
    handleCreate,
  } = useShoppingListsController(user);

  if (isLoading) return <PageLoadingState />;
  if (!household) {
    return (
      <PageContainer safeArea={false}>
        <FeedbackMessage message={error || 'Household details are unavailable.'} />
      </PageContainer>
    );
  }

  return (
    <PageContainer safeArea={false}>
      <PageHeading title="Shopping lists" description="Shared shopping lists for your household." />
      <FeedbackMessage message={error} />
      <ShoppingSectionHeader
        title="Your lists"
        addAccessibilityLabel="Create shopping list"
        disabled={!isOnline}
        onAdd={openDialog}
      />
      <ListGroup>
        {lists.length === 0 ? (
          <MutedText>No shopping lists yet. Create one to get started.</MutedText>
        ) : lists.map((list) => (
          <ShoppingListCard
            key={list.id}
            list={list}
            onPress={() => router.push(`/shopping/${list.id}` as Href)}
          />
        ))}
      </ListGroup>
      <ShoppingEntryDialog
        visible={newTitle !== null}
        title="New shopping list"
        fieldLabel="List title"
        placeholder="For example, Weekly groceries"
        submitLabel="Create list"
        value={newTitle ?? ''}
        error={error}
        isSaving={isBusy}
        disabled={!isOnline}
        onClose={closeDialog}
        onValueChange={changeTitle}
        onSubmit={() => { void handleCreate(); }}
      />
    </PageContainer>
  );
}
