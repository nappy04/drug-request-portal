// Supabase Edge Function: employee-login
// รับ { employee_code } → ตรวจผ่าน rpc_employee_login_check (service_role) → คืน token_hash
// ฝั่งเว็บนำ token_hash ไป supabase.auth.verifyOtp({ token_hash, type: 'magiclink' }) เพื่อได้ session
//
// Deploy (ต้องปิด verify_jwt เพราะเรียกก่อนล็อกอิน):
//   supabase functions deploy employee-login --no-verify-jwt
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405);

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'BAD_REQUEST' }, 400);
  }

  const code = String(body?.employee_code ?? '').trim();
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });

  // รูปแบบผิดก็นับเป็นครั้งที่ผิดด้วย (ส่งผ่าน RPC เดียวกัน)
  const { data: uid, error } = await admin.rpc('rpc_employee_login_check', { p_employee_code: code.slice(0, 32), p_ip: ip });
  if (error) {
    if (/LOGIN_LOCKED/.test(error.message)) return json({ error: 'LOGIN_LOCKED' }, 429);
    console.error('rpc_employee_login_check', error.message);
    return json({ error: 'SERVER_ERROR' }, 500);
  }
  if (!uid) return json({ error: 'INVALID_CREDENTIALS' }, 401);

  const { data: u, error: ue } = await admin.auth.admin.getUserById(uid as string);
  const email = u?.user?.email;
  if (ue || !email) return json({ error: 'SERVER_ERROR' }, 500);

  // generateLink ไม่ส่งอีเมลจริง แค่สร้าง token ให้แลกเป็น session
  const { data: link, error: le } = await admin.auth.admin.generateLink({ type: 'magiclink', email });
  const token_hash = link?.properties?.hashed_token;
  if (le || !token_hash) return json({ error: 'SERVER_ERROR' }, 500);

  return json({ token_hash });
});
