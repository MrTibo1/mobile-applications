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
    <>
      <Text size="xl" weight="bold" align={align}>{title}</Text>
      {description ? <Text tone="muted" align={align}>{description}</Text> : null}
    </>
  );
}
