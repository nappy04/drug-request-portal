import { ArrowRight, ShoppingBasket } from 'lucide-react';

type Props = { count: number; totalUnits: number; onOpen: () => void };

export function CartBar({ count, totalUnits, onOpen }: Props) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 px-4">
      <button
        type="button"
        onClick={onOpen}
        className="pointer-events-auto mx-auto flex w-full max-w-2xl items-center gap-3 rounded-2xl bg-primary px-4 py-3 text-primary-foreground shadow-lg shadow-primary/30 transition active:scale-[0.98]"
      >
        <span className="relative grid size-10 place-items-center rounded-xl bg-white/18">
          <ShoppingBasket className="size-5" />
          <i className="absolute -top-1.5 -right-1.5 grid min-w-5 place-items-center rounded-full bg-white px-1 text-[11px] leading-5 font-bold text-primary not-italic">{count}</i>
        </span>
        <span className="grid flex-1 text-left">
          <b className="text-sm">{count} รายการ</b>
          <small className="text-xs text-primary-foreground/80">รวม {totalUnits.toLocaleString('th-TH')} หน่วย</small>
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-semibold">
          ตรวจสอบและส่ง <ArrowRight className="size-4" />
        </span>
      </button>
    </div>
  );
}
