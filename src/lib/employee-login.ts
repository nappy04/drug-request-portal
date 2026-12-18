import { supabase } from './supabase';
import { friendlyError } from './errors';

export const EMPLOYEE_CODE_LENGTH = 4;

/** เข้าสู่ระบบด้วยรหัสพนักงานผ่าน Edge Function `employee-login` — คืนข้อความ error หรือ null */
export async function employeeLogin(employeeCode: string): Promise<string | null> {
  try {
    const { data, error } = await supabase.functions.invoke('employee-login', {
      body: { employee_code: employeeCode.trim() },
    });
    if (error) {
      let code = '';
      try {
        code = (await (error as any).context?.json?.())?.error ?? '';
      } catch {
        /* ignore */
      }
      throw new Error(code || error.message);
    }
    if (!data?.token_hash) throw new Error('INVALID_CREDENTIALS');

    const { error: verifyError } = await supabase.auth.verifyOtp({ token_hash: data.token_hash, type: 'magiclink' });
    if (verifyError) throw verifyError;
    return null;
  } catch (e: any) {
    return friendlyError(e);
  }
}
