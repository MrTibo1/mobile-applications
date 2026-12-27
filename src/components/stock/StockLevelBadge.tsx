import { getStockLevel, type StockItem } from '../../services/stockService';
import { Badge } from '../primitives/Badge';

interface StockLevelBadgeProps {
  item: StockItem;
}

/** Marks low and out-of-stock items; items with enough stock show nothing (BR-STOCK-002). */
export function StockLevelBadge({ item }: StockLevelBadgeProps) {
  const level = getStockLevel(item);
  if (level === 'OUT_OF_STOCK') return <Badge label="Out of stock" variant="error" />;
  if (level === 'LOW') return <Badge label="Low" variant="warning" />;
  return null;
}
