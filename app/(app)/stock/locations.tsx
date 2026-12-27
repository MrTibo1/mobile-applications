import { router, type Href } from 'expo-router';
import { BackButton } from '../../../src/components/common/BackButton';
import { FeedbackMessage } from '../../../src/components/common/FeedbackMessage';
import { MutedText } from '../../../src/components/common/MutedText';
import { PageContainer } from '../../../src/components/common/PageContainer';
import { PageHeading } from '../../../src/components/common/PageHeading';
import { PageLoadingState } from '../../../src/components/common/PageLoadingState';
import { ListGroup } from '../../../src/components/shopping/ListGroup';
import { LocationRow } from '../../../src/components/stock/LocationRow';
import { NewLocationForm } from '../../../src/components/stock/NewLocationForm';
import { useStorageLocationsController } from '../../../src/hooks/useStorageLocationsController';

export default function StorageLocationsScreen() {
  const {
    locations,
    isLoading,
    isOnline,
    isBusy,
    error,
    handleAdd,
    handleRename,
    handleDelete,
  } = useStorageLocationsController();

  if (isLoading) return <PageLoadingState />;

  const isDisabled = !isOnline || isBusy;

  return (
    <PageContainer safeArea={false}>
      <BackButton label="Stock" onPress={() => router.replace('/stock' as Href)} />
      <PageHeading title="Locations" description="Places in your home where stock is kept. Tap a name to change it." />
      <FeedbackMessage message={error} />
      <ListGroup>
        {locations?.length === 0 ? <MutedText>No locations yet.</MutedText> : null}
        {locations?.map((location) => (
          <LocationRow
            key={location.id}
            location={location}
            disabled={isDisabled}
            onRename={(name) => handleRename(location, name)}
            onDelete={() => { void handleDelete(location); }}
          />
        ))}
      </ListGroup>
      <NewLocationForm disabled={isDisabled} onAdd={handleAdd} />
    </PageContainer>
  );
}
