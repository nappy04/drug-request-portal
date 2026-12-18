import { Plus, Repeat } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { QtyStepper } from './QtyStepper';
import { PrepackBadge } from './PrepackBadge';
import { formatQty } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CartItem, Drug } from '@/lib/types';

type Props = {
  drug: Drug;
  /** null = ยังไม่รู้ยอดคงเหลือ */
  stock: number | null;
  item?: CartItem;
  onAdd: () => void;
  onChangeMode: () => void;
  onQty: (n: number) => void;
  onRemove: () => void;
};

export function DrugCard({ drug, stock, item, onAdd, onChangeMode, onQty, onRemove }: Props) {
  const picked = !!item;
  const unit = drug.base_unit || 'หน่วย';

  return (
    <article
      className={cn(
        'flex items-center gap-3 rounded-2xl border bg-card p-3.5 shadow-xs transition-colors',
        picked && 'border-primary/50 bg-primary/[0.04] ring-1 ring-primary/30'
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="text-[15px] leading-snug font-semibold">{drug.name_th}</h3>
          <PrepackBadge drug={drug} />
          {drug.is_controlled && <Badge variant="destructive">ยาควบคุม</Badge>}
        </div>

        <p className="mt-1 text-xs text-muted-foreground">
          <span className="font-mono">{drug.drug_code}</span>
          {drug.strength && <> · {drug.strength}</>}
          {drug.dosage_form && <> · {drug.dosage_form}</>}
        </p>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          {stock != null ? (
            <span className="font-medium text-success">
              คงเหลือ {formatQty(stock)} {unit}
            </span>
          ) : (
            <span className="text-muted-foreground">หน่วย: {drug.base_unit || '—'}</span>
          )}
          {drug.is_prepack && drug.prepack_qty != null && (
            <span className="text-muted-foreground">
              1 แพ็ก = {formatQty(drug.prepack_qty)} {unit}
            </span>
          )}
        </div>

        {item && drug.is_prepack && (
          <p className="mt-1 text-xs font-medium text-primary">
            เลือกแล้ว: {formatQty(item.qty)} {item.mode === 'prepack' ? 'แพ็ก' : unit}
          </p>
        )}
      </div>

      {picked ? (
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <QtyStepper qty={item.qty} onChange={onQty} onRemove={onRemove} />
          {drug.is_prepack && (
            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-primary" onClick={onChangeMode}>
              <Repeat className="size-3" /> เปลี่ยนรูปแบบ
            </Button>
          )}
        </div>
      ) : (
        <Button size="icon" className="size-11 shrink-0 rounded-full" onClick={onAdd} aria-label={`เพิ่ม ${drug.name_th}`}>
          <Plus className="size-5" />
        </Button>
      )}
    </article>
  );
}
