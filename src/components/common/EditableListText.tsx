import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';

interface EditableListTextProps {
  value: string;
  accessibilityLabel: string;
  placeholder?: string;
  maxLength?: number;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoFocus?: boolean;
  commitOnBlur?: boolean;
  /** Starts editing with the whole text selected, so typing replaces it. */
  startsSelected?: boolean;
  disabled?: boolean;
  completed?: boolean;
  onDraftChange?: (value: string) => void;
  onCommit: (value: string) => Promise<boolean>;
}

export function EditableListText({
  value,
  accessibilityLabel,
  placeholder,
  maxLength = 240,
  autoCapitalize = 'none',
  autoFocus = false,
  commitOnBlur = true,
  startsSelected = false,
  disabled = false,
  completed = false,
  onDraftChange,
  onCommit,
}: EditableListTextProps) {
  const [isEditing, setIsEditing] = useState(autoFocus || startsSelected);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const isCommitting = useRef(false);

  useEffect(() => {
    if (!isEditing && !autoFocus) setDraft(value);
  }, [autoFocus, isEditing, value]);

  // Android ignores a request for the keyboard while the input has no size yet, so wait for its layout.
  const isFocusPending = useRef(isEditing);
  const focusAfterFirstLayout = () => {
    if (!isFocusPending.current) return;
    isFocusPending.current = false;
    inputRef.current?.focus();
  };

  const commit = async () => {
    if (isCommitting.current) return;
    const cleanValue = draft.trim();
    if (!cleanValue && !autoFocus) {
      setDraft(value);
      setIsEditing(false);
      return;
    }
    if (!autoFocus && cleanValue === value.trim()) {
      setIsEditing(false);
      return;
    }

    isCommitting.current = true;
    const saved = await onCommit(cleanValue);
    isCommitting.current = false;
    if (saved) {
      setDraft(cleanValue);
      setIsEditing(false);
    }
  };

  // Closing the card removes the input without a blur event, which would lose what was typed.
  const commitUnsavedText = useRef(() => {});
  commitUnsavedText.current = () => {
    if (isEditing && commitOnBlur) void commit();
  };
  useEffect(() => () => commitUnsavedText.current(), []);

  if (!isEditing) {
    return (
      <Pressable
        style={styles.valueContainer}
        onPress={() => {
          setDraft(value);
          isFocusPending.current = true;
          setIsEditing(true);
        }}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        <Text weight="medium" style={completed ? styles.completed : undefined}>{value}</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.editor}>
      <TextInput
        ref={inputRef}
        onLayout={focusAfterFirstLayout}
        style={[styles.input, completed && styles.completed]}
        value={draft}
        selectTextOnFocus={startsSelected && draft === value}
        onChangeText={(text) => {
          setDraft(text);
          onDraftChange?.(text);
        }}
        onBlur={() => {
          if (commitOnBlur) void commit();
        }}
        onSubmitEditing={() => void commit()}
        placeholder={placeholder}
        maxLength={maxLength}
        autoCapitalize={autoCapitalize}
        returnKeyType="done"
        editable={!disabled}
        accessibilityLabel={accessibilityLabel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  valueContainer: { flex: 1, minWidth: 0 },
  editor: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, minWidth: 0, paddingVertical: 6, color: colors.text, fontSize: 16 },
  completed: { textDecorationLine: 'line-through', color: colors.textMuted },
});
