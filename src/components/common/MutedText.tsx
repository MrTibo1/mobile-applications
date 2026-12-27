import type { PropsWithChildren } from 'react';
import { Text } from '../primitives/Text';

interface MutedTextProps extends PropsWithChildren {
  size?: 'sm' | 'md';
}

/** Secondary text, such as details and empty-list messages. */
export function MutedText({ children, size = 'md' }: MutedTextProps) {
  return <Text size={size} color="#69756F">{children}</Text>;
}
