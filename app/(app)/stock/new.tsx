import { router, useLocalSearchParams, type Href } from 'expo-router';
import { BackButton } from '../../../src/components/common/BackButton';
import { PageContainer } from '../../../src/components/common/PageContainer';
import { PageHeading } from '../../../src/components/common/PageHeading';
import { PageLoadingState } from '../../../src/components/common/PageLoadingState';
import { StockItemForm } from '../../../src/components/stock/StockItemForm';
import { useStockItemController } from '../../../src/hooks/useStockItemController';

export default function NewStockItemScreen() {
  const { barcode } = useLocalSearchParams<{ barcode?: string }>();
  // Coming from the barcode page, go back there so the next product can be scanned.
  const returnTo = (barcode ? '/stock/scan' : '/stock') as Href;
  const {
    household,
    values,
    locations,
    isLoading,
    isOnline,
    isBusy,
    error,
    updateValues,
    handleSave,
    handleAddLocation,
  } = useStockItemController({ itemId: null, barcode, returnTo });

  if (isLoading) return <PageLoadingState />;

  return (
    <PageContainer safeArea={false}>
      <BackButton label={barcode ? 'Barcodes' : 'Stock'} onPress={() => router.replace(returnTo)} />
      <PageHeading
        title="New item"
        description={barcode ? 'This barcode is new to your household. Give the product a name.' : undefined}
      />
      <StockItemForm
        values={values}
        locations={locations}
        submitLabel="Add to stock"
        error={error}
        isSaving={isBusy}
        disabled={!isOnline || !household}
        onChange={updateValues}
        onAddLocation={handleAddLocation}
        onSubmit={() => { void handleSave(); }}
      />
    </PageContainer>
  );
}
