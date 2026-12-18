-- =====================================================================
-- เข้าสู่ระบบด้วย "รหัสพนักงาน 4 หลัก" อย่างเดียว
-- รันใน Supabase SQL Editor ครั้งเดียว (รันซ้ำได้) — ไม่แตะตาราง stock / requisition เดิม
-- =====================================================================

-- นับครั้งที่ลองผิดต่อ IP (ผิด 10 ครั้ง พัก 15 นาที) กันการไล่เดารหัสพนักงาน
create table if not exists public.login_attempts (
  key          text primary key,          -- 'ip:<address>'
  fails        int not null default 0,
  locked_until timestamptz
);
alter table public.login_attempts enable row level security;   -- ไม่มี policy = browser เข้าถึงตรงไม่ได้
revoke all on public.login_attempts from anon, authenticated;

-- ใช้โดย Edge Function เท่านั้น (service_role)
-- คืน user id เมื่อมีรหัสพนักงานนี้ (active และไม่ซ้ำ), null เมื่อไม่พบ; raise 'LOGIN_LOCKED' เมื่อถูกพัก
create or replace function public.rpc_employee_login_check(p_employee_code text, p_ip text) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_code text := lower(btrim(coalesce(p_employee_code, '')));
  v_key  text := 'ip:' || coalesce(nullif(btrim(p_ip), ''), 'unknown');
  v_row  public.login_attempts;
  v_uid  uuid;
  n      int;
begin
  select * into v_row from public.login_attempts where key = v_key for update;
  if found and v_row.locked_until is not null and v_row.locked_until > now() then
    raise exception 'LOGIN_LOCKED';
  end if;

  if v_code ~ '^\d{4}$' then
    select count(*) into n from public.profiles where lower(btrim(employee_code)) = v_code and is_active;
    if n = 1 then
      select id into v_uid from public.profiles where lower(btrim(employee_code)) = v_code and is_active;
      delete from public.login_attempts where key = v_key;
      return v_uid;
    end if;
  end if;

  -- ไม่พบ → นับครั้งผิด (return แทน raise เพื่อให้บันทึกไม่ถูก rollback)
  if not found then
    insert into public.login_attempts(key, fails) values (v_key, 1);
  else
    if v_row.locked_until is not null and v_row.locked_until <= now() then v_row.fails := 0; end if;
    v_row.fails := v_row.fails + 1;
    update public.login_attempts
       set fails = v_row.fails,
           locked_until = case when v_row.fails >= 10 then now() + interval '15 minutes' else null end
     where key = v_key;
  end if;
  return null;
end $$;

revoke all on function public.rpc_employee_login_check(text, text) from public, anon, authenticated;
grant execute on function public.rpc_employee_login_check(text, text) to service_role;

-- (ถ้าเคยรันไฟล์ pin_login.sql รุ่นก่อนหน้า และไม่ใช้แล้ว ลบของเก่าได้:)
-- drop function if exists public.rpc_pin_login_check(text, text), public.rpc_has_my_pin(),
--   public.rpc_set_my_pin(text), public.rpc_verify_my_pin(text),
--   public.pin_check_locked(text), public.pin_register_fail(text), public.pin_clear(text);
-- drop table if exists public.user_pins, public.pin_attempts;
