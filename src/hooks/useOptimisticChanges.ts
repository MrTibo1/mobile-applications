import { useRef, useState } from 'react';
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
 * Changes list items on screen at once and saves them in the background. Changes to the same item
 * are saved one after the other; an item that is still being saved is listed in `pendingIds`.
 */
export function useOptimisticChanges({ attempt, refresh }: Pick<OnlineAction, 'attempt' | 'refresh'>) {
  const [pendingIds, setPendingIds] = useState<ReadonlySet<number>>(() => new Set());
  const lastSaves = useRef(new Map<number, Promise<boolean>>());

  const applyChange = async (change: OptimisticChange): Promise<boolean> => {
    const previousSave = lastSaves.current.get(change.id);
    const save = attempt(async () => {
      change.show();
      await previousSave;
      try {
        await change.save();
      } catch (saveError) {
        change.undo();
        throw saveError;
      }
    }, change.failureMessage);
    lastSaves.current.set(change.id, save);
    setPendingIds((current) => new Set(current).add(change.id));

    const isSaved = await save;
    // A newer change to this item is still on its way; reloading now would hide it for a moment.
    if (lastSaves.current.get(change.id) !== save) return isSaved;

    if (isSaved) await refresh(change.reload);
    if (lastSaves.current.get(change.id) === save) {
      lastSaves.current.delete(change.id);
      setPendingIds((current) => new Set([...current].filter((id) => id !== change.id)));
    }
    return isSaved;
  };

  return { pendingIds, applyChange };
}
