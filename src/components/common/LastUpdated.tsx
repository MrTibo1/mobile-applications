import { describePastDay } from '../../utils/date';
import { MutedText } from './MutedText';

interface LastUpdatedProps {
  userName: string;
  updatedAt: string;
}

/** Who last changed something and when, for example "Demo User updated yesterday". */
export function LastUpdated({ userName, updatedAt }: LastUpdatedProps) {
  return <MutedText size="sm">{userName} updated {describePastDay(updatedAt)}</MutedText>;
}
