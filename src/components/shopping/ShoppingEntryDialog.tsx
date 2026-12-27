import { Dialog } from '../common/Dialog';
import { FeedbackMessage } from '../common/FeedbackMessage';
import { StyledButton } from '../common/StyledButton';
import { InputField } from '../primitives/InputField';

interface ShoppingEntryDialogProps {
  visible: boolean;
  title: string;
  fieldLabel: string;
  placeholder: string;
  submitLabel: string;
  value: string;
  error: string;
  isSaving: boolean;
  disabled?: boolean;
  onClose: () => void;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
}

export function ShoppingEntryDialog({
  visible,
  title,
  fieldLabel,
  placeholder,
  submitLabel,
  value,
  error,
  isSaving,
  disabled = false,
  onClose,
  onValueChange,
  onSubmit,
}: ShoppingEntryDialogProps) {
  return (
    <Dialog visible={visible} title={title} closeLabel="Close dialog" onClose={onClose}>
      <InputField
        label={fieldLabel}
        value={value}
        onChangeText={onValueChange}
        placeholder={placeholder}
        maxLength={160}
        returnKeyType="done"
        autoCapitalize="sentences"
        editable={!disabled}
      />
      <FeedbackMessage message={error} />
      <StyledButton label={submitLabel} onPress={onSubmit} isLoading={isSaving} disabled={disabled} />
    </Dialog>
  );
}
