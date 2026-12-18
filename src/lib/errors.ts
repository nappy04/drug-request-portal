export const friendlyError = (e: any) => {
  const m = String(e?.message || e || 'เกิดข้อผิดพลาด');

  if (/LOGIN_LOCKED/i.test(m)) return 'ลองผิดหลายครั้ง กรุณารอ 15 นาทีแล้วลองใหม่';
  if (/INVALID_CREDENTIALS/i.test(m)) return 'ไม่พบรหัสพนักงานนี้ในระบบ';
  if (/Edge Function|FunctionsFetch|Failed to send a request/i.test(m))
    return 'เรียก Edge Function employee-login ไม่ได้ (ยังไม่ได้ติดตั้ง หรือเชื่อมต่อไม่ได้)';
  if (/Invalid login credentials/i.test(m)) return 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
  if (/Email not confirmed/i.test(m)) return 'กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ หรือปิด Confirm email ใน Supabase';
  if (/User already registered/i.test(m)) return 'อีเมลนี้มีบัญชีอยู่แล้ว กรุณาเข้าสู่ระบบ';
  if (/duplicate key|already exists/i.test(m)) return 'ข้อมูลนี้มีอยู่ในระบบแล้ว กรุณาตรวจสอบอีเมลหรือรหัสพนักงาน';
  if (/UNAUTHORIZED/i.test(m)) return 'กรุณาเข้าสู่ระบบใหม่';
  if (/DEPARTMENT_NOT_SELECTED/i.test(m)) return 'ไม่พบหน่วยงานที่สมัคร กรุณาติดต่อผู้ดูแลระบบ';
  if (/DEPARTMENT_NOT_ACTIVE/i.test(m)) return 'หน่วยงานที่เลือกไม่ได้เปิดใช้งาน';
  if (/FORBIDDEN|42501/i.test(m)) return 'บัญชีนี้ไม่มีสิทธิ์ดำเนินการ';
  if (/does not exist|schema cache|PGRST/i.test(m)) return 'ไม่พบตารางหรือ RPC ที่จำเป็น กรุณาตรวจสอบฐานข้อมูล Supabase';
  if (/network|fetch failed|Failed to fetch/i.test(m)) return 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้';

  return m;
};
