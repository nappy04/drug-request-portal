import { PackageCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatQty } from '@/lib/format';
import type { Drug } from '@/lib/types';

export function PrepackBadge({ drug, showRatio = false }: { drug: Drug; showRatio?: boolean }) {
  if (!drug.is_prepack) return null;
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <Badge variant="info">
        <PackageCheck /> PRE-PACK
      </Badge>
      {showRatio && drug.prepack_qty != null && (
        <span className="text-xs text-muted-foreground">
          1 แพ็ก = {formatQty(drug.prepack_qty)} {drug.base_unit || 'หน่วย'}
        </span>
      )}
    </span>
  );
}
