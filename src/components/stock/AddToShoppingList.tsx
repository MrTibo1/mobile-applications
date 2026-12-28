import { Pressable, StyleSheet, View } from 'react-native';
import type { ShoppingListSummary } from '../../services/shoppingService';
import { FeedbackMessage } from '../common/FeedbackMessage';
import { MutedText } from '../common/MutedText';
import { StyledButton } from '../common/StyledButton';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface AddToShoppingListProps {
  /** The lists to choose from, or null while the choice is closed. */
  lists: ShoppingListSummary[] | null;
  notice: string;
  error: string;
  isBusy: boolean;
  disabled?: boolean;
  onOpen: () => void;
  onClose: () => void;
  onChoose: (list: ShoppingListSummary) => void;
}

/** Offers the household's shopping lists for a stock item (Story_010). */
export function AddToShoppingList({
  lists,
  notice,
  error,
  isBusy,
  disabled = false,
  onOpen,
  onClose,
  onChoose,
}: AddToShoppingListProps) {
  return (
    <View style={styles.container}>
      <FeedbackMessage message={error} />
      <FeedbackMessage message={notice} tone="success" />
      {lists === null ? (
        <StyledButton
          label="Add to shopping list"
          variant="secondary"
          isLoading={isBusy}
          disabled={disabled}
          onPress={onOpen}
        />
      ) : (
        <View style={styles.choices}>
          <Text weight="bold">Add to which list?</Text>
          {lists.length === 0 ? (
            <MutedText>There are no shopping lists yet. Create one on the Shopping tab first.</MutedText>
          ) : lists.map((list) => (
            <Pressable
              key={list.id}
              style={[styles.choice, (disabled || isBusy) && styles.disabled]}
              onPress={() => onChoose(list)}
              disabled={disabled || isBusy}
              accessibilityRole="button"
            >
              <Text weight="medium" tone="primary">{list.title}</Text>
            </Pressable>
          ))}
          <StyledButton label="Cancel" variant="secondary" disabled={isBusy} onPress={onClose} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  choices: { padding: 14, gap: 8, borderRadius: radius.lg, backgroundColor: colors.surface },
  choice: { minHeight: 44, justifyContent: 'center' },
  disabled: { opacity: 0.6 },
});
