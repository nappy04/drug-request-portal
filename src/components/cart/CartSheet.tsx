import { Loader2, Repeat, Send, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { QtyStepper } from '@/components/drugs/QtyStepper';
import { PrepackBadge } from '@/components/drugs/PrepackBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { formatQty, getRequestQty, todayLocal } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CartLine, Department, Drug, CartMode, Priority, Warehouse } from '@/lib/types';

export type RequestOptions = { priority: Priority; neededBy: string; note: string };

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  lines: CartLine[];
  totalUnits: number;
  stock: Record<string, number> | null;
  departments: Department[];
  warehouses: Warehouse[];
  departmentId: string;
  warehouseId: string;
  onDepartment: (id: string) => void;
  onWarehouse: (id: string) => void;
  options: RequestOptions;
  onOptions: (o: RequestOptions) => void;
  busy: boolean;
  onQty: (id: string, n: number) => void;
  onRemove: (id: string) => void;
  onChangeMode: (drug: Drug, mode: CartMode, qty: number) => void;
  onSubmit: () => void;
};

export function CartSheet(p: Props) {
  const dept = p.departments.find((d) => d.id === p.departmentId);
  const wh = p.warehouses.find((w) => w.id === p.warehouseId);

  return (
    <Sheet open={p.open} onOpenChange={p.onOpenChange}>
      <SheetContent aria-describedby="cart-desc" onOpenAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>ตรวจสอบใบขอเบิก</SheetTitle>
          <SheetDescription id="cart-desc">
            {p.lines.length} รายการ · รวม {p.totalUnits.toLocaleString('th-TH')} หน่วย
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4">
          {p.lines.length === 0 ? (
            <EmptyState title="ตะกร้าว่าง" />
          ) : (
            <ul className="grid divide-y rounded-2xl border bg-card">
              {p.lines.map((line) => {
                const { drug, qty, mode } = line;
                const req = getRequestQty(line);
                const have = p.stock ? (p.stock[drug.id] ?? 0) : null;
                const over = have != null && req > have;
                return (
                  <li key={drug.id} className="grid gap-2 p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm leading-snug font-semibold">{drug.name_th}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          <span className="font-mono">{drug.drug_code}</span> · {drug.base_unit}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => p.onRemove(drug.id)}
                        aria-label="ลบรายการ"
                        className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="grid gap-1 text-xs">
                        <PrepackBadge drug={drug} showRatio />
                        <span className="font-medium text-primary">
                          {mode === 'prepack'
                            ? `${formatQty(qty)} แพ็ก = ${formatQty(req)} ${drug.base_unit}`
                            : `${formatQty(qty)} ${drug.base_unit}`}
                        </span>
                      </div>
                      <QtyStepper qty={qty} onChange={(n) => p.onQty(drug.id, n)} onRemove={() => p.onRemove(drug.id)} />
                    </div>

                    {over && (
                      <p className="rounded-lg bg-warning/15 px-2.5 py-1.5 text-xs font-medium text-[oklch(0.45_0.1_70)]">
                        {have! > 0
                          ? `คงเหลือเพียง ${formatQty(have!)} ${drug.base_unit} (อาจได้ไม่ครบ)`
                          : 'ไม่มีคงเหลือในคลังแล้ว'}
                      </p>
                    )}

                    {drug.is_prepack && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-fit px-2 text-xs text-primary"
                        onClick={() => p.onChangeMode(drug, mode, qty)}
                      >
                        <Repeat className="size-3" /> เปลี่ยนรูปแบบการเบิก
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-5 grid gap-4">
            {p.departments.length > 1 ? (
              <Field label="หน่วยงานที่เบิก">
                <Select value={p.departmentId} onValueChange={p.onDepartment}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {p.departments.map((d) => (
                      <SelectItem key={d.id} value={d.id}>{d.code} — {d.name_th}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            ) : (
              <Fixed label="หน่วยงาน" value={dept?.name_th} />
            )}

            {p.warehouses.length > 1 ? (
              <Field label="เบิกจากคลัง">
                <Select value={p.warehouseId} onValueChange={p.onWarehouse}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {p.warehouses.map((w) => (
                      <SelectItem key={w.id} value={w.id}>{w.code} — {w.name_th}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            ) : (
              <Fixed label="เบิกจากคลัง" value={wh?.name_th} />
            )}

            <Field label="ความเร่งด่วน">
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
                {(['normal', 'urgent'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => p.onOptions({ ...p.options, priority: v })}
                    className={cn(
                      'h-10 rounded-lg text-sm font-medium transition',
                      p.options.priority === v
                        ? v === 'urgent'
                          ? 'bg-destructive text-white shadow-xs'
                          : 'bg-card text-foreground shadow-xs'
                        : 'text-muted-foreground'
                    )}
                  >
                    {v === 'normal' ? 'ปกติ' : 'เร่งด่วน'}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="วันที่ต้องการใช้ (ถ้ามี)">
              <Input type="date" value={p.options.neededBy} min={todayLocal()} onChange={(e) => p.onOptions({ ...p.options, neededBy: e.target.value })} />
            </Field>

            <Field label="หมายเหตุ (ถ้ามี)">
              <Textarea rows={2} value={p.options.note} onChange={(e) => p.onOptions({ ...p.options, note: e.target.value })} placeholder="ข้อมูลเพิ่มเติมสำหรับคลังยา" />
            </Field>
          </div>

          <p className="mt-4 rounded-xl bg-muted px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
            การส่งใบเบิกยังไม่ตัดสต็อก จนกว่าคลังยาจะกดจ่ายยา เมื่อจ่ายแล้วให้กด “ยืนยันรับยา” ในหน้าประวัติ
          </p>
        </div>

        <SheetFooter>
          <Button size="lg" onClick={p.onSubmit} disabled={p.busy || !p.lines.length}>
            {p.busy ? <Loader2 className="animate-spin" /> : <Send />}
            {p.busy ? 'กำลังส่งใบเบิก…' : `ส่งใบขอเบิก (${p.lines.length} รายการ)`}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function Fixed({ label, value }: { label: string; value?: string }) {
  return (
    <div className="grid gap-0.5 rounded-xl bg-muted px-3.5 py-2.5">
      <small className="text-xs text-muted-foreground">{label}</small>
      <b className="text-sm">{value}</b>
    </div>
  );
}
