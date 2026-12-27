import { Link, type Href } from 'expo-router';
import { Text } from '../primitives/Text';

interface LinkPromptProps {
  question: string;
  linkLabel: string;
  href: Href;
}

/** A question followed by a link, such as "New here? Create an account". */
export function LinkPrompt({ question, linkLabel, href }: LinkPromptProps) {
  return (
    <Text align="center">
      {question} <Link href={href}><Text weight="bold" tone="primary">{linkLabel}</Text></Link>
    </Text>
  );
}
