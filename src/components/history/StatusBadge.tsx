import { Badge } from '@/components/ui/badge';
import { statusText, statusVariant } from '@/lib/format';

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant={statusVariant[status] ?? 'muted'}>{statusText[status] ?? status}</Badge>;
}
