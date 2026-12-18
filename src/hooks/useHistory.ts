import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { friendlyError } from '@/lib/errors';
import type { Department, Req, ReqLine } from '@/lib/types';

type Notify = { error: (m: string) => void; success: (m: string) => void };

export function useHistory(enabled: boolean, departments: Department[], active: boolean, notify: Notify) {
  const [history, setHistory] = useState<Req[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [lineCache, setLineCache] = useState<Record<string, ReqLine[]>>({});
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(
    async (quiet = false) => {
      if (!departments.length) return;
      if (!quiet) setLoading(true);
      try {
        const { data, error } = await supabase
          .from('v_requisitions')
          .select('*')
          .in('department_id', departments.map((d) => d.id))
          .order('created_at', { ascending: false })
          .limit(100);
        if (error) throw error;
        setHistory((data ?? []) as Req[]);
      } catch (e: any) {
        if (!quiet) notify.error(`โหลดประวัติไม่สำเร็จ: ${friendlyError(e)}`);
      } finally {
        if (!quiet) setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [departments]
  );

  // โหลดเงียบๆ ทุก 30 วินาที (ให้ badge "รอยืนยันรับ" อัปเดต)
  useEffect(() => {
    if (!(enabled && departments.length)) return;
    void load(true);
    const t = window.setInterval(() => {
      if (!document.hidden) void load(true);
    }, 30000);
    return () => window.clearInterval(t);
  }, [enabled, departments, load]);

  useEffect(() => {
    if (enabled && active) void load();
  }, [enabled, active, load]);

  const sorted = useMemo(
    () =>
      [...history].sort(
        (a, b) =>
          Number(b.status === 'issued') - Number(a.status === 'issued') ||
          b.created_at.localeCompare(a.created_at)
      ),
    [history]
  );

  const toReceive = history.filter((r) => r.status === 'issued').length;

  const toggleLines = async (req: Req) => {
    if (expanded === req.id) {
      setExpanded(null);
      return;
    }
    setExpanded(req.id);
    if (lineCache[req.id] && req.status !== 'issued') return;

    const { data, error } = await supabase
      .from('v_requisition_lines')
      .select('id,drug_code,drug_name,base_unit,dosage_form,strength,qty_requested,qty_approved,qty_issued,on_hand')
      .eq('requisition_id', req.id)
      .order('line_no');
    if (error) {
      notify.error(friendlyError(error));
      return;
    }
    setLineCache((old) => ({ ...old, [req.id]: (data ?? []) as ReqLine[] }));
  };

  const confirmReceived = async (req: Req) => {
    setConfirming(true);
    try {
      const { error } = await supabase.rpc('rpc_confirm_requisition_received', { p_req_id: req.id });
      if (error) throw error;
      notify.success('ยืนยันรับยาเรียบร้อยแล้ว');
      void load(true);
    } catch (e: any) {
      notify.error(friendlyError(e));
    } finally {
      setConfirming(false);
    }
  };

  const reset = useCallback(() => {
    setHistory([]);
    setLineCache({});
    setExpanded(null);
  }, []);

  return { history: sorted, loading, expanded, lineCache, toReceive, confirming, load, toggleLines, confirmReceived, reset };
}
