import { router, type Href } from 'expo-router';
import { BackButton } from '../../../src/components/common/BackButton';
import { FeedbackMessage } from '../../../src/components/common/FeedbackMessage';
import { PageContainer } from '../../../src/components/common/PageContainer';
import { PageHeading } from '../../../src/components/common/PageHeading';
import { PageLoadingState } from '../../../src/components/common/PageLoadingState';
import { StyledButton } from '../../../src/components/common/StyledButton';
import { BarcodeCamera } from '../../../src/components/stock/BarcodeCamera';
import { BarcodeNumberForm } from '../../../src/components/stock/BarcodeNumberForm';
import { ScannedItemPanel } from '../../../src/components/stock/ScannedItemPanel';
import { useBarcodeController } from '../../../src/hooks/useBarcodeController';

export default function ScanBarcodeScreen() {
  const {
    household,
    item,
    notice,
    isPaused,
    isLoading,
    isOnline,
    isBusy,
    error,
    findProduct,
    handleScan,
    handleScanNext,
    handleAdjust,
  } = useBarcodeController();

  if (isLoading) return <PageLoadingState />;

  const isDisabled = !isOnline || isBusy || !household;

  return (
    <PageContainer safeArea={false}>
      <BackButton label="Stock" onPress={() => router.replace('/stock' as Href)} />
      <PageHeading title="Scan a barcode" />
      <FeedbackMessage message={error} />
      <FeedbackMessage message={notice} tone="success" />
      {item ? (
        <ScannedItemPanel
          key={item.id}
          item={item}
          disabled={isDisabled}
          onAdjust={handleAdjust}
          onScanNext={handleScanNext}
        />
      ) : null}
      {isPaused && !item && !isBusy ? (
        <StyledButton label="Scan again" onPress={handleScanNext} />
      ) : null}
      <BarcodeCamera isPaused={isPaused || !isOnline} onScanned={handleScan} />
      <BarcodeNumberForm disabled={isDisabled} onSubmit={(barcode) => { void findProduct(barcode); }} />
    </PageContainer>
  );
}
