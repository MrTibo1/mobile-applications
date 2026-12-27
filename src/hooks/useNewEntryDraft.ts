import { useRef, useState } from 'react';

interface NewEntryDraftOptions {
  /** Saves the typed text and returns whether that worked; the text is kept when it did not. */
  save: (text: string) => Promise<boolean>;
  /** Clears anything else that belongs to the draft, such as a due date. */
  onReset?: () => void;
}

/** The "new entry" row at the end of a list. `rowKey` changes whenever a fresh, empty row is needed. */
export function useNewEntryDraft({ save, onReset }: NewEntryDraftOptions) {
  const [isActive, setIsActive] = useState(false);
  const [rowKey, setRowKey] = useState(0);
  const text = useRef('');

  const reset = (isRowOpen: boolean) => {
    text.current = '';
    onReset?.();
    setIsActive(isRowOpen);
    if (isRowOpen) setRowKey((current) => current + 1);
  };

  /** Enter in the row: saves and closes it. An empty row just closes. */
  const commit = async (value: string): Promise<boolean> => {
    const isDone = !value.trim() || await save(value);
    if (isDone) reset(false);
    return isDone;
  };

  /** The "Add new" button: opens the row, or saves what was typed and opens the next one. */
  const addNew = async () => {
    const isEmptyRow = isActive && !text.current.trim();
    if (isEmptyRow) {
      setRowKey((current) => current + 1);
      return;
    }
    if (!isActive || await save(text.current)) reset(true);
  };

  const setText = (value: string) => { text.current = value; };

  return { isActive, rowKey, setText, commit, addNew };
}
