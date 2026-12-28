import { useState } from 'react';
import { TextInput, View, StyleSheet, type TextInputProps } from 'react-native';
import { Text } from './Text';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface InputFieldProps extends Omit<TextInputProps, 'style' | 'value' | 'onChangeText'> {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
}

export function InputField({ label, value, onChangeText, error, ...inputProps }: InputFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      <Text size="sm" weight="medium">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        {...inputProps}
        value={value}
        onChangeText={onChangeText}
        onFocus={(event) => {
          setIsFocused(true);
          inputProps.onFocus?.(event);
        }}
        onBlur={(event) => {
          setIsFocused(false);
          inputProps.onBlur?.(event);
        }}
        autoCapitalize={inputProps.autoCapitalize ?? 'none'}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, isFocused && styles.inputFocused, error ? styles.inputError : undefined]}
      />
      {error ? <Text size="sm" tone="danger">{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  input: { minHeight: 50, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 11, backgroundColor: colors.surface, color: colors.text, fontSize: 16 },
  inputFocused: { borderColor: colors.primary },
  inputError: { borderColor: colors.danger },
});
