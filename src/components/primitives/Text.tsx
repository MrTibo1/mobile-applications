import { Text as RNText, StyleSheet, type StyleProp, type TextStyle } from 'react-native';
import { textTones, type TextTone } from '../../theme/colors';

interface TextProps {
  style?: StyleProp<TextStyle>;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  weight?: 'normal' | 'medium' | 'bold';
  tone?: TextTone;
  align?: 'left' | 'center' | 'right';
  numberOfLines?: number;
}

export function Text({
  children,
  size = 'md',
  weight = 'normal',
  tone = 'default',
  align = 'left',
  numberOfLines,
  style,
}: TextProps) {
  return (
    <RNText
      style={[
        styles[size],
        styles[weight],
        { textAlign: align, color: textTones[tone] },
        style,
      ]}
      numberOfLines={numberOfLines}
    >
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  sm: { fontSize: 13, lineHeight: 18 },
  md: { fontSize: 15, lineHeight: 22 },
  lg: { fontSize: 18, lineHeight: 25 },
  xl: { fontSize: 26, lineHeight: 34 },
  normal: { fontWeight: '400' },
  medium: { fontWeight: '500' },
  bold: { fontWeight: '700' },
});
