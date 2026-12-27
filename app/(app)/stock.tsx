import { router, type Href } from 'expo-router';
import { FeedbackMessage } from '../../src/components/common/FeedbackMessage';
import { PageContainer } from '../../src/components/common/PageContainer';
import { PageHeading } from '../../src/components/common/PageHeading';
import { PageLoadingState } from '../../src/components/common/PageLoadingState';
import { StockActions } from '../../src/components/stock/StockActions';
import { StockList } from '../../src/components/stock/StockList';
import { useStockController } from '../../src/hooks/useStockController';
import { useAuthStore } from '../../src/state/useAuthStore';

export default function StockScreen() {
  const user = useAuthStore((state) => state.user);
  const {
    household,
    items,
    locations,
    hasStock,
    isLoading,
    isOnline,
    isBusy,
    error,
    handleAdjust,
  } = useStockController(user);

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
      <PageHeading title="Stock" description="What your household has at home." />
      <StockActions
        isOnline={isOnline}
        onScan={() => router.push('/stock/scan' as Href)}
        onAddItem={() => router.push('/stock/new' as Href)}
        onManageLocations={() => router.push('/stock/locations' as Href)}
      />
      <FeedbackMessage message={error} />
      {hasStock ? (
        <StockList
          items={items}
          locations={locations}
          disabled={!isOnline || isBusy}
          onEdit={(item) => router.push(`/stock/${item.id}` as Href)}
          onAdjust={handleAdjust}
        />
      ) : null}
    </PageContainer>
  );
}
