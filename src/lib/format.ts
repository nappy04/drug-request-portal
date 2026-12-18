import type { CartLine } from './types';

// วันที่ในเขตเวลาเครื่อง (toISOString เป็น UTC ทำให้ช่วงเที่ยงคืน–7 โมงเช้าของไทยได้ "เมื่อวาน")
export const todayLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const fmtDateTime = (v: string) =>
  new Date(v).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' });

export const formatQty = (value: number) =>
  Number(value).toLocaleString('th-TH', { maximumFractionDigits: 3 });

/** จำนวนจริงที่ส่งให้ RPC โดยแปลงแพ็กเป็นหน่วย */
export const getRequestQty = (item: CartLine) =>
  item.mode === 'prepack' ? item.qty * Number(item.drug.prepack_qty || 0) : item.qty;

export const statusText: Record<string, string> = {
  draft: 'ฉบับร่าง',
  submitted: 'รอคลังจ่ายยา',
  approved: 'รอคลังจ่ายยา',
  issuing: 'คลังกำลังจ่ายยา',
  issued: 'จ่ายยาแล้ว รอยืนยันรับ',
  received: 'รับยาเรียบร้อย',
  rejected: 'ไม่จ่ายยา',
  cancelled: 'ยกเลิก',
};

export type StatusVariant = 'muted' | 'warning' | 'info' | 'success' | 'done' | 'destructive';

export const statusVariant: Record<string, StatusVariant> = {
  draft: 'muted',
  submitted: 'warning',
  approved: 'warning',
  issuing: 'info',
  issued: 'success',
  received: 'done',
  rejected: 'destructive',
  cancelled: 'muted',
};
