import { useRef, useState } from 'react';
import { Warehouse as WarehouseIcon } from 'lucide-react';
import { AddDrugDialog } from '@/components/drugs/AddDrugDialog';
import { DrugList } from '@/components/drugs/DrugList';
import { DrugSearch } from '@/components/drugs/DrugSearch';
import { CartSheet, type RequestOptions } from '@/components/cart/CartSheet';
import { CartBar } from '@/components/layout/CartBar';
import type { useCatalog } from '@/hooks/useCatalog';
import type { useCart } from '@/hooks/useCart';
import { friendlyError } from '@/lib/errors';
import { notify } from '@/lib/notify';
import { submitRequisition } from '@/lib/requisitions';
import { getRequestQty } from '@/lib/format';
import type { CartMode, Department, Drug, Warehouse } from '@/lib/types';

type Props = {
  catalog: ReturnType<typeof useCatalog>;
  cart: ReturnType<typeof useCart>;
  departments: Department[];
  warehouses: Warehouse[];
  departmentId: string;
  warehouseId: string;
  onDepartment: (id: string) => void;
  onWarehouse: (id: string) => void;
  onSubmitted: () => void;
};

type AddTarget = { drug: Drug; mode: CartMode; qty: number; replace: boolean };

const defaultOptions: RequestOptions = { priority: 'normal', neededBy: '', note: '' };

export function NewRequestPage({ catalog, cart, departments, warehouses, departmentId, warehouseId, onDepartment, onWarehouse, onSubmitted }: Props) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [options, setOptions] = useState<RequestOptions>(defaultOptions);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState<AddTarget | null>(null);
  const createKeyRef = useRef<string | null>(null);

  const { drugs, stock, stockError, loading, query, setQuery, filtered, pageLimit } = catalog;
  const warehouse = warehouses.find((w) => w.id === warehouseId);

  const showSkeleton = (loading && !drugs.length) || (drugs.length > 0 && !stock && !stockError);

  const handleAdd = (drug: Drug) => {
    if (!drug.is_prepack) return cart.addUnit(drug);
    setAdding({ drug, mode: 'prepack', qty: 1, replace: false });
  };

  const handleChangeMode = (drug: Drug) => {
    const item = cart.cart[drug.id];
    setAdding({ drug, mode: item?.mode ?? 'prepack', qty: item?.qty ?? 1, replace: !!item });
  };

  const submit = async () => {
    if (!departmentId || !warehouseId) return notify.error('กรุณาเลือกหน่วยงานและคลังยา');
    if (!cart.lines.length) return notify.error('กรุณาเลือกรายการยาอย่างน้อย 1 รายการ');
    if (cart.lines.some((x) => !Number.isFinite(x.qty) || x.qty <= 0 || !(getRequestQty(x) > 0)))
      return notify.error('จำนวนยาไม่ถูกต้อง');

    setBusy(true);
    try {
      createKeyRef.current ??= crypto.randomUUID();
      await submitRequisition({
        warehouseId,
        departmentId,
        priority: options.priority,
        neededBy: options.neededBy,
        note: options.note,
        lines: cart.lines,
        idempotencyKey: createKeyRef.current,
      });
      createKeyRef.current = null;
      cart.clear();
      setOptions(defaultOptions);
      setSheetOpen(false);
      setQuery('');
      notify.success('ส่งใบขอเบิกเรียบร้อยแล้ว');
      catalog.loadStock(warehouseId);
      onSubmitted();
    } catch (e: any) {
      notify.error(`ส่งใบเบิกไม่สำเร็จ: ${friendlyError(e)}`);
    } finally {
      setBusy(false);
    }
  };

  const meta = !drugs.length
    ? 'กำลังโหลดรายการยา…'
    : `${stock ? `${Object.keys(stock).length.toLocaleString('th-TH')} รายการที่มีคงเหลือ` : `${drugs.length.toLocaleString('th-TH')} รายการยา`}${
        query ? ` · พบ ${filtered.length >= pageLimit ? `${pageLimit}+` : filtered.length} รายการ` : ''
      }`;

  return (
    <>
      <div className="h-full overflow-y-auto overscroll-contain">
        <div className="sticky top-0 z-10 border-b bg-background/95 px-4 pt-3 pb-3 backdrop-blur">
          <div className="mx-auto grid max-w-2xl gap-2">
            <DrugSearch value={query} onChange={setQuery} />
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>{meta}</span>
              {warehouse && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-2.5 py-1 font-medium text-secondary-foreground">
                  <WarehouseIcon className="size-3.5" /> {warehouse.name_th}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className={`mx-auto max-w-2xl px-4 pt-3 ${cart.lines.length ? 'pb-28' : 'pb-6'}`}>
          {stockError && (
            <p className="mb-3 rounded-xl bg-warning/15 px-3.5 py-2.5 text-xs font-medium text-[oklch(0.45_0.1_70)]">
              ยังตรวจยอดคงเหลือไม่ได้ จึงแสดงยาทุกรายการ (ผู้ดูแลต้องติดตั้ง migration 0013)
            </p>
          )}
          <DrugList
            drugs={showSkeleton ? [] : filtered}
            stock={stock}
            cart={cart.cart}
            loading={showSkeleton}
            hasQuery={!!query}
            pageLimit={pageLimit}
            onAdd={handleAdd}
            onChangeMode={handleChangeMode}
            onQty={cart.setQty}
            onRemove={cart.remove}
          />
        </div>
      </div>

      {cart.lines.length > 0 && !sheetOpen && (
        <CartBar count={cart.lines.length} totalUnits={cart.totalUnits} onOpen={() => setSheetOpen(true)} />
      )}

      <AddDrugDialog
        drug={adding?.drug ?? null}
        initialMode={adding?.mode}
        initialQty={adding?.qty}
        replace={adding?.replace}
        onClose={() => setAdding(null)}
        onConfirm={(drug, mode, qty) => {
          if (adding?.replace) cart.replaceItem(drug, mode, qty);
          else cart.addWithMode(drug, mode, qty);
          setAdding(null);
        }}
      />

      <CartSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        lines={cart.lines}
        totalUnits={cart.totalUnits}
        stock={stock}
        departments={departments}
        warehouses={warehouses}
        departmentId={departmentId}
        warehouseId={warehouseId}
        onDepartment={onDepartment}
        onWarehouse={onWarehouse}
        options={options}
        onOptions={setOptions}
        busy={busy}
        onQty={cart.setQty}
        onRemove={cart.remove}
        onChangeMode={(drug, mode, qty) => {
          setSheetOpen(false);
          setAdding({ drug, mode, qty, replace: true });
        }}
        onSubmit={submit}
      />
    </>
  );
}
