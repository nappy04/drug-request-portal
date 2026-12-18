import { supabase } from './supabase';
import { getRequestQty } from './format';
import type { CartLine, Priority } from './types';

type SubmitInput = {
  warehouseId: string;
  departmentId: string;
  priority: Priority;
  neededBy: string;
  note: string;
  lines: CartLine[];
  idempotencyKey: string;
};

/** สร้าง → บันทึกรายการ → ส่งใบขอเบิก (ผ่าน RPC เดิม) */
export async function submitRequisition(i: SubmitInput) {
  const { data: reqId, error: e1 } = await supabase.rpc('rpc_create_requisition', {
    p_warehouse_id: i.warehouseId,
    p_department_id: i.departmentId,
    p_priority: i.priority,
    p_needed_by: i.neededBy || null,
    p_note: i.note.trim() || null,
    p_idempotency_key: i.idempotencyKey,
  });
  if (e1) throw e1;

  const { error: e2 } = await supabase.rpc('rpc_save_requisition_lines', {
    p_req_id: reqId,
    p_lines: i.lines.map((x) => ({ drug_id: x.drug.id, qty: getRequestQty(x) })),
  });
  if (e2) throw e2;

  const { error: e3 } = await supabase.rpc('rpc_submit_requisition', { p_req_id: reqId });
  if (e3) throw e3;
}
