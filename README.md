# Drug Request Portal — เว็บเบิกยาสำหรับเจ้าหน้าที่

เว็บแยกจากเว็บคลังยาเดิม (React + Vite + TypeScript) สำหรับเจ้าหน้าที่เข้าสู่ระบบด้วย Email/Password, เลือกรายการยาได้จาก master `public.drug_items` ชุดเดียวกับคลังเดิม, สร้าง/ส่งใบขอเบิก และติดตามสถานะ/ยืนยันรับยา

## โครงสร้างโค้ด (หลังแยก components + shadcn/ui)

```
src/
  components/
    ui/        shadcn/ui (button, input, dialog, sheet, select, alert-dialog, input-otp, sonner ...)
    auth/      AuthPage, LoginForm, RegisterForm, PinScreen
    drugs/     DrugList, DrugCard, DrugSearch, QtyStepper, AddDrugDialog
    cart/      CartSheet
    history/   HistoryList, RequisitionCard, ReceiveDialog, StatusBadge
    layout/    AppHeader, BottomNav, CartBar
    common/    LoadingScreen, StatusScreen, EmptyState, InstallDialog, FormField
  hooks/       useAuth, useCatalog, useCart, useHistory, usePinLock, usePwaInstall
  pages/       NewRequestPage, HistoryPage
  lib/         supabase, types, format, errors, requisitions, pin (จุดเชื่อมระบบ PIN)
```

## เข้าสู่ระบบ: รหัสพนักงาน 4 หลัก หรือ Gmail/อีเมล

หน้าแรกให้เลือกวิธีเข้า 2 แบบ
1. **รหัสพนักงาน 4 หลัก** — กรอกครบแล้วเข้าทันที (ตรวจกับ `profiles.employee_code`)
2. **Gmail (Google) หรืออีเมล + รหัสผ่านเดิม**

### ติดตั้ง (ทำครั้งเดียว)
1. รัน `supabase/employee_login.sql` ใน Supabase SQL Editor (สร้างตารางนับครั้งที่ลองผิดต่อ IP + ฟังก์ชันตรวจรหัส)
2. Deploy Edge Function (ติดตั้ง Supabase CLI และ `supabase link` โปรเจกต์ก่อน):
   ```
   supabase functions deploy employee-login --no-verify-jwt
   ```
3. ถ้าจะใช้ปุ่ม Google: Supabase → Authentication → Providers → Google และเพิ่ม URL ของเว็บใน Authentication → URL Configuration → Redirect URLs

### ข้อควรรู้
- รหัสพนักงานไม่ใช่ความลับ ใครรู้รหัสของคนอื่นก็เข้าระบบแทนคนนั้นได้ (ส่งใบเบิก/กดยืนยันรับยาในชื่อเขา) ระบบจำกัดเฉพาะการไล่เดา: ผิด 10 ครั้งต่อ IP พัก 15 นาที
- เข้าด้วยรหัสพนักงานได้เฉพาะบัญชีที่ `employee_code` เป็นตัวเลข 4 หลัก ไม่ซ้ำกัน, `is_active = true` และมีอีเมลใน Auth — คนที่รหัสไม่ตรงเงื่อนไขนี้ใช้ Gmail/อีเมลแทน
- บัญชี Google ที่เข้าครั้งแรกต้องมีโปรไฟล์ (`profiles`: รหัสพนักงาน, หน่วยงาน) ในระบบด้วย มิฉะนั้นจะขึ้น "ยังไม่มีสิทธิ์เข้าใช้งาน"

## ขอบเขตความปลอดภัย

- ใช้ Supabase project เดียวกับเว็บคลังเดิม และใช้เฉพาะ Publishable/anon key ฝั่ง browser
- ไม่มีตาราง stock ใหม่ และไม่มีโค้ดแก้ไข `stock_balances`, `stock_movements` หรือ `inventory_documents`
- อ่านรายการยาจาก `public.drug_items` เท่านั้น
- สร้างคำขอผ่าน RPC เดิม: `rpc_create_requisition`, `rpc_save_requisition_lines`, `rpc_submit_requisition`
- ยืนยันรับผ่าน `rpc_confirm_requisition_received`
- แสดงประวัติผ่าน `v_requisitions` และ `v_requisition_lines`
- บัญชีต้องมี `profiles.is_active = true` และมี `department_memberships` อย่างน้อยหนึ่งรายการ
- ผู้ใช้เลือกได้เฉพาะหน่วยงานที่ผูกกับบัญชีของตนเอง แม้รายการยาจะเห็นเหมือนกันทุกหน่วยงาน
- การอนุมัติทำในเว็บคลัง/เภสัชกรเดิม; การอนุมัติคำขอไม่ตัด stock จนกว่า workflow จ่ายยาของคลังจะ post เอกสาร ISSUE ผ่าน RPC เดิม

## ติดตั้งบน Windows

1. ติดตั้ง Node.js LTS
2. แตก ZIP ไปไว้ในโฟลเดอร์ เช่น `D:\drug-request-portal`
3. เปิด PowerShell ในโฟลเดอร์นั้น แล้วรัน:

```powershell
Copy-Item .env.example .env.local
notepad .env.local
npm install
npm run dev
```

4. กรอก `.env.local` ด้วย URL และ Publishable/anon key ของ Supabase โปรเจกต์เดิม:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

5. เปิด URL ที่ Vite แสดง (โดยปกติ `http://localhost:5173`)
6. สำหรับทดสอบ production build: `npm run build`

## Supabase ที่ต้องมีอยู่แล้ว

โปรเจกต์นี้ไม่เพิ่ม migration ใหม่ เพราะตั้งใจ reuse schema/RPC ของคลังเดิม ต้องติดตั้ง migration เดิมครบถึง `0011_prepack.sql` โดยเฉพาะ `0008_departments_requisitions.sql` ซึ่งสร้าง departments, department_memberships, requisitions, requisition_lines, RPCs และ views ที่เว็บนี้เรียกใช้

ตรวจสอบใน Supabase SQL Editor ก่อนเปิดใช้งาน:

```sql
select
  to_regclass('public.drug_items') as drug_items,
  to_regclass('public.departments') as departments,
  to_regclass('public.department_memberships') as department_memberships,
  to_regclass('public.requisitions') as requisitions,
  to_regclass('public.v_requisitions') as v_requisitions,
  to_regclass('public.v_requisition_lines') as v_requisition_lines,
  to_regprocedure('public.rpc_create_requisition(uuid,uuid,text,date,text,text)') as create_requisition_rpc,
  to_regprocedure('public.rpc_save_requisition_lines(uuid,jsonb)') as save_lines_rpc,
  to_regprocedure('public.rpc_submit_requisition(uuid)') as submit_requisition_rpc,
  to_regprocedure('public.rpc_confirm_requisition_received(uuid)') as confirm_received_rpc;
```

ทุกค่าควรไม่เป็น `NULL` หากเป็น `NULL` ให้ตรวจสอบ migration เดิมก่อน ไม่ต้องสร้างตาราง stock เพิ่ม และห้าม reset ฐานข้อมูลคลังเดิม

ผู้ดูแลระบบต้องสร้าง Auth user และกำหนด `profiles` + `department_memberships` ให้เจ้าหน้าที่ก่อนเข้าใช้ รวมถึงมี active warehouse อย่างน้อยหนึ่งแห่ง

## ถ้าเจอ error

- `FORBIDDEN`: บัญชียังไม่มี department membership หรือ profile ไม่ active
- `Could not find the function ...`: migration 0008 ยังไม่ได้ติดตั้ง หรือ schema cache ยังไม่ refresh
- `relation/view does not exist`: ตรวจ migration 0008 และชื่อ view
- `Invalid login credentials`: ตรวจบัญชี Auth และรหัสผ่าน

อย่าใช้ service_role key ใน `.env.local` และอย่ารัน migration ชุดนี้กับฐานข้อมูลใหม่แยกจากคลังเดิม
