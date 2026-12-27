import { router, useLocalSearchParams, type Href } from 'expo-router';
import { BackButton } from '../../../src/components/common/BackButton';
import { DeleteButton } from '../../../src/components/common/DeleteButton';
import { FeedbackMessage } from '../../../src/components/common/FeedbackMessage';
import { PageContainer } from '../../../src/components/common/PageContainer';
import { PageHeading } from '../../../src/components/common/PageHeading';
import { PageLoadingState } from '../../../src/components/common/PageLoadingState';
import { StockItemForm } from '../../../src/components/stock/StockItemForm';
import { useStockItemController } from '../../../src/hooks/useStockItemController';

const STOCK_PAGE = '/stock' as Href;

export default function StockItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    item,
    values,
    locations,
    isLoading,
    isOnline,
    isBusy,
    error,
    updateValues,
    handleSave,
    handleDelete,
    handleAddLocation,
  } = useStockItemController({ itemId: Number(id), returnTo: STOCK_PAGE });

  if (isLoading) return <PageLoadingState />;
  if (!item) {
    return (
      <PageContainer safeArea={false}>
        <BackButton label="Stock" onPress={() => router.replace(STOCK_PAGE)} />
        <FeedbackMessage message={error || 'Connect to the internet to open this item.'} />
      </PageContainer>
    );
  }

  return (
    <PageContainer safeArea={false}>
      <BackButton label="Stock" onPress={() => router.replace(STOCK_PAGE)} />
      <PageHeading title={item.name} />
      <StockItemForm
        values={values}
        locations={locations}
        submitLabel="Save changes"
        error={error}
        isSaving={isBusy}
        disabled={!isOnline}
        onChange={updateValues}
        onAddLocation={handleAddLocation}
        onSubmit={() => { void handleSave(); }}
      />
      <DeleteButton
        label="Delete item"
        confirmTitle="Delete this item?"
        confirmMessage={`"${item.name}" and its barcode will be removed from your household's stock.`}
        disabled={!isOnline || isBusy}
        onDelete={() => { void handleDelete(); }}
      />
    </PageContainer>
  );
}
