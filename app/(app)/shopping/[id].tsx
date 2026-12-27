import { router, useLocalSearchParams, type Href } from 'expo-router';
import { AddNewListEntryButton } from '../../../src/components/common/AddNewListEntryButton';
import { FeedbackMessage } from '../../../src/components/common/FeedbackMessage';
import { ListGroup } from '../../../src/components/shopping/ListGroup';
import { NewListEntryRow } from '../../../src/components/shopping/NewListEntryRow';
import { PageContainer } from '../../../src/components/common/PageContainer';
import { PageLoadingState } from '../../../src/components/common/PageLoadingState';
import { BackButton } from '../../../src/components/common/BackButton';
import { MutedText } from '../../../src/components/common/MutedText';
import { PageHeading } from '../../../src/components/common/PageHeading';
import { MoveToStockDialog } from '../../../src/components/shopping/MoveToStockDialog';
import { ShoppingListItemRow } from '../../../src/components/shopping/ShoppingListItemRow';
import { Text } from '../../../src/components/primitives/Text';
import { useMoveToStock } from '../../../src/hooks/useMoveToStock';
import { useShoppingListController } from '../../../src/hooks/useShoppingListController';
import { useNetworkStatus } from '../../../src/hooks/useNetworkStatus';
import { useAuthStore } from '../../../src/state/useAuthStore';

export default function ShoppingListDetailScreen() {
  const user = useAuthStore((state) => state.user);
  const isOnline = useNetworkStatus();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    household,
    list,
    items,
    isDraftActive,
    draftKey,
    isLoading,
    isSaving,
    pendingItemIds,
    error,
    handleCommitNewItem,
    handleAddNewItem,
    handleEditItem,
    handleToggleItem,
    reloadList,
    updateDraftItemName,
  } = useShoppingListController(user, Number(id));
  const move = useMoveToStock(household?.id, reloadList);

  if (isLoading) return <PageLoadingState />;
  if (!household || !list || !user) {
    return (
      <PageContainer safeArea={false}>
        <BackButton label="All shopping lists" onPress={() => router.replace('/shopping' as Href)} />
        <FeedbackMessage message={error || 'Shopping list details are unavailable.'} />
      </PageContainer>
    );
  }

  return (
    <PageContainer safeArea={false}>
      <BackButton label="All shopping lists" onPress={() => router.replace('/shopping' as Href)} />
      <PageHeading title={list.title} />
      <MutedText size="sm">
        Updated by {list.updatedByName} · {new Date(list.updatedAt).toLocaleString()}
      </MutedText>
      <FeedbackMessage message={error || (move.pendingMove ? '' : move.error)} />
      <Text size="lg" weight="bold">Items ({items.length})</Text>
      <ListGroup>
        {items.length === 0 ? (
          <MutedText>No items yet. Add one to get started.</MutedText>
        ) : items.map((item) => (
          <ShoppingListItemRow
            key={item.id}
            item={item}
            disabled={!isOnline || move.isBusy || pendingItemIds.has(item.id)}
            onToggle={() => { void handleToggleItem(item); }}
            onEdit={(name) => handleEditItem(item, name)}
            onMoveToStock={() => { void move.startMove(item); }}
          />
        ))}
        {isDraftActive ? (
          <NewListEntryRow
            key={draftKey}
            accessibilityLabel="New shopping item"
            placeholder="New item"
            maxLength={160}
            autoCapitalize="sentences"
            onDraftChange={updateDraftItemName}
            onCommit={handleCommitNewItem}
            disabled={!isOnline}
          />
        ) : null}
        <AddNewListEntryButton
          accessibilityLabel="Add new shopping item"
          disabled={!isOnline || isSaving}
          onPress={() => { void handleAddNewItem(); }}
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
