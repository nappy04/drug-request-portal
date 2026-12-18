import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { friendlyError } from '@/lib/errors';
import type { Drug } from '@/lib/types';

const PAGE_LIMIT = 100;

/** รายการยา + ยอดคงเหลือของคลังที่เลือก + ค้นหา */
export function useCatalog(enabled: boolean, warehouseId: string, onError: (msg: string) => void) {
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [loading, setLoading] = useState(false);
  // drug_id → จำนวนที่เบิกได้ — null = ยังไม่โหลด
  const [stock, setStock] = useState<Record<string, number> | null>(null);
  const [stockError, setStockError] = useState(false);
  const [query, setQuery] = useState('');

  const loadDrugs = useCallback(async () => {
    setLoading(true);
    try {
      const all: Drug[] = [];
      const size = 1000;
      for (let from = 0; ; from += size) {
        const { data, error } = await supabase
          .from('drug_items')
          .select('id,drug_code,name_th,base_unit,dosage_form,strength,is_controlled,is_prepack,prepack_qty,prepack_source_id')
          .eq('is_active', true)
          .order('name_th')
          .range(from, from + size - 1);
        if (error) throw error;

        const rows = (data ?? []).map((row) => ({
          ...row,
          is_prepack: row.is_prepack ?? false,
          prepack_qty: row.prepack_qty == null ? null : Number(row.prepack_qty),
          prepack_source_id: row.prepack_source_id ?? null,
        })) as Drug[];
        all.push(...rows);
        if (rows.length < size) break;
      }
      setDrugs(all);
    } catch (e: any) {
      onError(`โหลดรายการยาไม่สำเร็จ: ${friendlyError(e)}`);
    } finally {
      setLoading(false);
    }
  }, [onError]);

  const loadStock = useCallback(async (wid: string) => {
    if (!wid) return;
    try {
      const { data, error } = await supabase.rpc('rpc_available_drugs', { p_warehouse_id: wid });
      if (error) throw error;
      const map: Record<string, number> = {};
      (data ?? []).forEach((r: { drug_id: string; qty: number | string }) => {
        const q = Number(r.qty);
        if (q > 0) map[r.drug_id] = q;
      });
      setStock(map);
      setStockError(false);
    } catch {
      // ยังไม่ได้ติดตั้ง migration 0013 หรือโหลดไม่ได้ → แสดงทุกรายการแทน
      setStock(null);
      setStockError(true);
    }
  }, []);

  useEffect(() => {
    if (enabled && !drugs.length) void loadDrugs();
  }, [enabled, drugs.length, loadDrugs]);

  // เปลี่ยนคลัง → ล้างยอดเดิมแล้วโหลดใหม่ และรีเฟรชเองทุก 30 วินาที
  useEffect(() => {
    if (!(enabled && warehouseId)) return;
    setStock(null);
    void loadStock(warehouseId);
    const t = window.setInterval(() => {
      if (!document.hidden) void loadStock(warehouseId);
    }, 30000);
    return () => window.clearInterval(t);
  }, [enabled, warehouseId, loadStock]);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    const base = stock ? drugs.filter((d) => (stock[d.id] ?? 0) > 0) : drugs;
    const rows = q
      ? base.filter((d) =>
          `${d.drug_code} ${d.name_th} ${d.strength ?? ''} ${d.dosage_form ?? ''} ${d.is_prepack ? 'prepack พรีแพค' : ''} ${d.prepack_qty ?? ''}`
            .toLocaleLowerCase()
            .includes(q)
        )
      : base;
    return rows.slice(0, PAGE_LIMIT);
  }, [drugs, stock, query]);

  const reset = useCallback(() => {
    setDrugs([]);
    setStock(null);
    setQuery('');
  }, []);

  return { drugs, loading, stock, stockError, query, setQuery, filtered, pageLimit: PAGE_LIMIT, loadStock, reset };
}
