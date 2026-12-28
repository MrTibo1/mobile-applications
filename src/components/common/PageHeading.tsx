import { StyleSheet, View } from 'react-native';
import { Text } from '../primitives/Text';

interface PageHeadingProps {
  title: string;
  description?: string;
  centered?: boolean;
}

/** Title and optional explanation at the top of a page. */
export function PageHeading({ title, description, centered = false }: PageHeadingProps) {
  const align = centered ? 'center' : 'left';
  return (
    <View style={styles.heading}>
      <Text size="xl" weight="bold" align={align}>{title}</Text>
      {description ? <Text tone="muted" align={align}>{description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { gap: 4 },
});
