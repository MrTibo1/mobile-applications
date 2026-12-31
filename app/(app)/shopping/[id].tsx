import { router, useLocalSearchParams, type Href } from 'expo-router';
import { AddNewListEntryButton } from '../../../src/components/common/AddNewListEntryButton';
import { BackButton } from '../../../src/components/common/BackButton';
import { FeedbackMessage } from '../../../src/components/common/FeedbackMessage';
import { LastUpdated } from '../../../src/components/common/LastUpdated';
import { ListGroup } from '../../../src/components/common/ListGroup';
import { MutedText } from '../../../src/components/common/MutedText';
import { NewListEntryRow } from '../../../src/components/common/NewListEntryRow';
import { PageContainer } from '../../../src/components/common/PageContainer';
import { PageHeading } from '../../../src/components/common/PageHeading';
import { PageLoadingState } from '../../../src/components/common/PageLoadingState';
import { MoveToStockDialog } from '../../../src/components/shopping/MoveToStockDialog';
import { ShoppingListItemRow } from '../../../src/components/shopping/ShoppingListItemRow';
import { Text } from '../../../src/components/primitives/Text';
import { useMoveToStock } from '../../../src/hooks/useMoveToStock';
import { useShoppingListController } from '../../../src/hooks/useShoppingListController';
import { useAuthStore } from '../../../src/state/useAuthStore';

const SHOPPING_PAGE = '/shopping' as Href;

export default function ShoppingListDetailScreen() {
  const user = useAuthStore((state) => state.user);
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    household,
    list,
    draft,
    isOnline,
    isLoading,
    isBusy,
    pendingItemIds,
    error,
    handleEditItem,
    handleToggleItem,
    handleDeleteItem,
    reload,
  } = useShoppingListController(user, Number(id));
  const move = useMoveToStock(household?.id, reload);

  if (isLoading) return <PageLoadingState />;
  if (!household || !list) {
    return (
      <PageContainer safeArea={false}>
        <BackButton label="All shopping lists" onPress={() => router.replace(SHOPPING_PAGE)} />
        <FeedbackMessage message={error || 'Shopping list details are unavailable.'} />
      </PageContainer>
    );
  }

  return (
    <PageContainer safeArea={false}>
      <BackButton label="All shopping lists" onPress={() => router.replace(SHOPPING_PAGE)} />
      <PageHeading title={list.title} />
      <LastUpdated userName={list.updatedByName} updatedAt={list.updatedAt} />
      <FeedbackMessage message={error} />
      {move.pendingMove ? null : <FeedbackMessage message={move.error} />}
      <Text size="lg" weight="bold">Items ({list.items.length})</Text>
      <ListGroup>
        {list.items.length === 0 ? (
          <MutedText>No items yet. Add one to get started.</MutedText>
        ) : list.items.map((item) => (
          <ShoppingListItemRow
            key={item.id}
            item={item}
            disabled={!isOnline || move.isBusy || pendingItemIds.has(item.id)}
            onToggle={() => { void handleToggleItem(item); }}
            onEdit={(name) => handleEditItem(item, name)}
            onDelete={() => { void handleDeleteItem(item); }}
            onMoveToStock={() => { void move.startMove(item); }}
          />
        ))}
        {draft.isActive ? (
          <NewListEntryRow
            key={draft.rowKey}
            accessibilityLabel="New shopping item"
            placeholder="New item"
            maxLength={160}
            autoCapitalize="sentences"
            onDraftChange={draft.setText}
            onCommit={draft.commit}
            disabled={!isOnline}
          />
        ) : null}
        <AddNewListEntryButton
          accessibilityLabel="Add new shopping item"
          disabled={!isOnline || isBusy}
          onPress={() => { void draft.addNew(); }}
        />
      </ListGroup>
      {move.pendingMove ? (
        <MoveToStockDialog
          itemName={move.pendingMove.shoppingItem.name}
          stockItem={move.pendingMove.stockItem}
          quantity={move.quantityText}
          error={move.error}
          isSaving={move.isBusy}
          onQuantityChange={move.setQuantityText}
          onCancel={move.cancelMove}
          onConfirm={() => { void move.confirmMove(); }}
        />
      ) : null}
    </PageContainer>
  );
}
