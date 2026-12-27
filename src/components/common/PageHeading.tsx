import { Text } from '../primitives/Text';

interface PageHeadingProps {
  title: string;
  description?: string;
}

/** Title and optional explanation at the top of a page. */
export function PageHeading({ title, description }: PageHeadingProps) {
  return (
    <>
      <Text size="xl" weight="bold">{title}</Text>
      {description ? <Text color="#52606D">{description}</Text> : null}
    </>
  );
}
