import { useState } from 'react';
import { Minus, Package, PackageCheck, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MAX_QTY } from '@/lib/cart-storage';
import { formatQty } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CartMode, Drug } from '@/lib/types';

type Props = {
  drug: Drug | null;
  initialMode?: CartMode;
  initialQty?: number;
  /** true = แก้รายการที่อยู่ในตะกร้าแล้ว (แทนที่ ไม่บวกเพิ่ม) */
  replace?: boolean;
  onClose: () => void;
  onConfirm: (drug: Drug, mode: CartMode, qty: number) => void;
};

/** ครอบด้วย key ตามยา เพื่อรีเซ็ตสถานะทุกครั้งที่เปิดยาตัวใหม่ */
export function AddDrugDialog(props: Props) {
  return (
    <Dialog open={!!props.drug} onOpenChange={(o) => !o && props.onClose()}>
      {props.drug && <AddDrugBody key={props.drug.id} {...props} drug={props.drug} />}
    </Dialog>
  );
}

function AddDrugBody({ drug, initialMode = 'prepack', initialQty = 1, replace, onClose, onConfirm }: Props & { drug: Drug }) {
  const [mode, setMode] = useState<CartMode>(initialMode);
  const [qtyText, setQtyText] = useState(String(initialQty));
  const [error, setError] = useState<string | null>(null);

  const unit = drug.base_unit || 'หน่วย';
  const hasPack = !!drug.prepack_qty && drug.prepack_qty > 0;
  const qty = Math.floor(Number(qtyText));
  const validQty = Number.isFinite(qty) && qty > 0 && qty <= MAX_QTY;

  const step = (delta: number) => setQtyText(String(Math.min(MAX_QTY, Math.max(1, (Math.floor(Number(qtyText)) || 0) + delta))));

  const confirm = () => {
    if (!validQty) return setError('กรุณากรอกจำนวนให้ถูกต้อง (1–99,999)');
    if (mode === 'prepack' && !hasPack) return setError('ยา PRE-PACK รายการนี้ยังไม่ได้กำหนดจำนวนต่อแพ็ก');
    onConfirm(drug, mode, qty);
  };

  const modes: { id: CartMode; icon: typeof Package; title: string; desc: string; disabled?: boolean }[] = [
    {
      id: 'prepack',
      icon: PackageCheck,
      title: 'Pre-pack',
      desc: hasPack ? `1 แพ็ก = ${formatQty(drug.prepack_qty!)} ${unit}` : 'ยังไม่ได้กำหนดจำนวนต่อแพ็ก',
      disabled: !hasPack,
    },
    { id: 'unit', icon: Package, title: 'จำนวนเม็ด/หน่วย', desc: `ระบุจำนวน ${unit} โดยตรง` },
  ];

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>เลือกรูปแบบการเบิก</DialogTitle>
        <DialogDescription>
          {drug.name_th} · <span className="font-mono">{drug.drug_code}</span>
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-2">
        {modes.map(({ id, icon: Icon, title, desc, disabled }) => (
          <button
            key={id}
            type="button"
            disabled={disabled}
            onClick={() => {
              setMode(id);
              setError(null);
            }}
            className={cn(
              'flex items-center gap-3 rounded-xl border p-3 text-left transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-50',
              mode === id ? 'border-primary bg-primary/[0.06] ring-1 ring-primary/40' : 'hover:bg-accent/60'
            )}
          >
            <span className={cn('grid size-10 place-items-center rounded-lg', mode === id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
              <Icon className="size-5" />
            </span>
            <span className="grid">
              <b className="text-sm">{title}</b>
              <small className="text-xs text-muted-foreground">{desc}</small>
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-2">
        <label htmlFor="add-qty" className="text-sm font-medium">
          {mode === 'prepack' ? 'จำนวนแพ็ก' : `จำนวน ${unit}`}
        </label>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="icon" onClick={() => step(-1)} aria-label="ลดจำนวน">
            <Minus />
          </Button>
          <input
            id="add-qty"
            type="number"
            min={1}
            max={MAX_QTY}
            step={1}
            inputMode="numeric"
            value={qtyText}
            onChange={(e) => {
              setQtyText(e.target.value);
              setError(null);
            }}
            onFocus={(e) => e.currentTarget.select()}
            onKeyDown={(e) => e.key === 'Enter' && confirm()}
            className="h-11 min-w-0 flex-1 [appearance:textfield] rounded-lg border border-input bg-card text-center text-xl font-semibold tabular-nums outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 [&::-webkit-inner-spin-button]:appearance-none"
          />
          <Button type="button" variant="outline" size="icon" onClick={() => step(1)} aria-label="เพิ่มจำนวน">
            <Plus />
          </Button>
        </div>

        {mode === 'prepack' && hasPack && (
          <p className="rounded-lg bg-muted px-3 py-2 text-center text-sm">
            {validQty ? (
              <>
                {formatQty(qty)} แพ็ก = <b className="text-primary">{formatQty(qty * drug.prepack_qty!)} {unit}</b>
              </>
            ) : (
              <>1 แพ็ก = {formatQty(drug.prepack_qty!)} {unit}</>
            )}
          </p>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          ยกเลิก
        </Button>
        <Button onClick={confirm}>
          {replace ? 'บันทึก' : (<><Plus /> เพิ่มลงตะกร้า</>)}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
