import { useEffect, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MAX_QTY } from '@/lib/cart-storage';

function QtyInput({ value, onCommit }: { value: number; onCommit: (n: number) => void }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  const commit = () => {
    const n = Math.floor(Number(text));
    if (!Number.isFinite(n) || n <= 0) return setText(String(value));
    onCommit(Math.min(n, MAX_QTY));
  };

  return (
    <input
      type="number"
      inputMode="numeric"
      min={1}
      max={MAX_QTY}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      aria-label="จำนวน"
      className="h-9 w-14 min-w-0 [appearance:textfield] bg-transparent text-center text-base font-semibold tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
    />
  );
}

type Props = { qty: number; onChange: (n: number) => void; onRemove?: () => void; className?: string };

export function QtyStepper({ qty, onChange, onRemove, className }: Props) {
  const atOne = qty <= 1 && !!onRemove;
  return (
    <div className={cn('inline-flex items-center rounded-full border bg-card p-0.5 shadow-xs', className)}>
      <button
        type="button"
        onClick={() => (atOne ? onRemove!() : onChange(qty - 1))}
        aria-label={atOne ? 'นำออกจากตะกร้า' : 'ลดจำนวน'}
        className={cn(
          'grid size-9 place-items-center rounded-full transition active:scale-90',
          atOne ? 'text-destructive hover:bg-destructive/10' : 'hover:bg-accent'
        )}
      >
        {atOne ? <Trash2 className="size-4" /> : <Minus className="size-4" />}
      </button>
      <QtyInput value={qty} onCommit={onChange} />
      <button
        type="button"
        onClick={() => onChange(qty + 1)}
        aria-label="เพิ่มจำนวน"
        className="grid size-9 place-items-center rounded-full transition hover:bg-accent active:scale-90"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
