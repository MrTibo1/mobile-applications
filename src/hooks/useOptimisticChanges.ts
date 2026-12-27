import { useState } from 'react';
import type { OnlineAction } from './useOnlineAction';

interface OptimisticChange {
  /** Id of the list item being changed. */
  id: number;
  /** Shows the change on screen before it is saved. */
  show: () => void;
  /** Puts the item back when saving fails. */
  undo: () => void;
  save: () => Promise<void>;
  reload: () => Promise<void>;
  failureMessage: string;
}

/**
 * Changes list items on screen at once and saves them in the background. Different items can be
 * changed at the same time; an item that is still being saved is listed in `pendingIds`.
 */
export function useOptimisticChanges({ attempt, refresh }: Pick<OnlineAction, 'attempt' | 'refresh'>) {
  const [pendingIds, setPendingIds] = useState<ReadonlySet<number>>(() => new Set());

  const applyChange = async (change: OptimisticChange): Promise<boolean> => {
    if (pendingIds.has(change.id)) return false;
    setPendingIds((current) => new Set(current).add(change.id));

    const isSaved = await attempt(async () => {
      change.show();
      try {
        await change.save();
      } catch (saveError) {
        change.undo();
        throw saveError;
      }
    }, change.failureMessage);
    if (isSaved) await refresh(change.reload);

    setPendingIds((current) => new Set([...current].filter((id) => id !== change.id)));
    return isSaved;
  };

  return { pendingIds, applyChange };
}
