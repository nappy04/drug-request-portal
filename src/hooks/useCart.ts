import { useEffect, useMemo, useState } from 'react';
import { CART_KEY, MAX_QTY, loadCart } from '@/lib/cart-storage';
import { getRequestQty } from '@/lib/format';
import type { CartItem, CartLine, CartMode, Drug } from '@/lib/types';

export function useCart(drugs: Drug[]) {
  const [cart, setCart] = useState<Record<string, CartItem>>(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  const lines = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, item]) => ({ drug: drugs.find((d) => d.id === id), qty: item.qty, mode: item.mode }))
        .filter((x) => x.drug) as CartLine[],
    [cart, drugs]
  );

  const totalUnits = lines.reduce((t, l) => t + getRequestQty(l), 0);

  /** เพิ่มยาแบบหน่วยปกติ +1 */
  const addUnit = (drug: Drug) =>
    setCart((old) => ({
      ...old,
      [drug.id]: { qty: Math.min((old[drug.id]?.qty ?? 0) + 1, MAX_QTY), mode: 'unit' },
    }));

  /** เพิ่มยาตามรูปแบบที่เลือก (ใช้กับ PRE-PACK) */
  const addWithMode = (drug: Drug, mode: CartMode, qty: number) =>
    setCart((old) => ({
      ...old,
      [drug.id]: {
        qty: Math.min((old[drug.id]?.mode === mode ? old[drug.id].qty : 0) + qty, MAX_QTY),
        mode,
      },
    }));

  /** แทนที่รายการเดิมด้วยรูปแบบ/จำนวนใหม่ (ใช้ตอน "เปลี่ยนรูปแบบ") */
  const replaceItem = (drug: Drug, mode: CartMode, qty: number) =>
    setCart((old) => ({ ...old, [drug.id]: { qty: Math.min(Math.floor(qty), MAX_QTY), mode } }));

  const setQty = (id: string, qty: number) =>
    setCart((old) => {
      const next = { ...old };
      if (qty <= 0) delete next[id];
      else next[id] = { ...next[id], qty: Math.min(Math.floor(qty), MAX_QTY) };
      return next;
    });

  const remove = (id: string) =>
    setCart((old) => {
      const next = { ...old };
      delete next[id];
      return next;
    });

  const clear = () => setCart({});

  return { cart, lines, totalUnits, addUnit, addWithMode, replaceItem, setQty, remove, clear };
}
