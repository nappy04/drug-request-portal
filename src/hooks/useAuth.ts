import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { friendlyError } from '@/lib/errors';
import { employeeLogin } from '@/lib/employee-login';
import type { Department, Profile, SignupForm, Warehouse } from '@/lib/types';

export const emptySignupForm: SignupForm = {
  full_name: '',
  employee_code: '',
  email: '',
  password: '',
  confirm_password: '',
  department_id: '',
};

/** จัดการ session, โปรไฟล์, หน่วยงาน/คลัง, เข้าสู่ระบบ/สมัคร/ออกจากระบบ */
export function useAuth(onSignedOut?: () => void) {
  const [sessionReady, setSessionReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [departmentId, setDepartmentId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [loading, setLoading] = useState(false);
  const [accessError, setAccessError] = useState<string | null>(null);

  const suppressAuthEventsRef = useRef(false);
  const currentUidRef = useRef<string | null>(null);
  const onSignedOutRef = useRef(onSignedOut);
  onSignedOutRef.current = onSignedOut;

  useEffect(() => {
    currentUidRef.current = userId;
  }, [userId]);

  const resetUserData = () => {
    setProfile(null);
    setDepartments([]);
    setWarehouses([]);
    setDepartmentId('');
    setWarehouseId('');
  };

  const completeSignup = async () => {
    const { data, error } = await supabase.rpc('rpc_complete_signup');
    if (error) throw error;
    if (!data?.success) throw new Error('ไม่สามารถกำหนดหน่วยงานให้บัญชีได้');
  };

  const loadUser = useCallback(async (uid: string) => {
    setLoading(true);
    setAccessError(null);
    try {
      const [p, dm, dp, w] = await Promise.all([
        supabase.from('profiles').select('id,full_name,employee_code,is_active').eq('id', uid).maybeSingle(),
        supabase.from('department_memberships').select('department_id').eq('user_id', uid),
        supabase.from('departments').select('id,code,name_th,dept_type').eq('is_active', true).order('code'),
        supabase.from('warehouses').select('id,code,name_th').eq('is_active', true).order('code'),
      ]);

      for (const x of [p, dm, dp, w]) if (x.error) throw x.error;

      if (!p.data) throw new Error('ไม่พบข้อมูลโปรไฟล์ของบัญชีนี้');
      if (!p.data.is_active) throw new Error('บัญชีนี้ยังไม่ได้เปิดใช้งาน');

      let ids = (dm.data ?? []).map((x) => x.department_id);

      // สมัครไว้แต่ยังไม่ได้ผูกหน่วยงาน (เช่น สมัครตอนยังเปิดยืนยันอีเมล หรือเข้าด้วยรหัสพนักงาน/Google)
      // → ผูกให้จากหน่วยงานที่ขอไว้ตอนสมัคร
      if (!ids.length) {
        const { data: pr } = await supabase.from('profiles').select('requested_department_id').eq('id', uid).maybeSingle();
        if (pr?.requested_department_id) {
          await completeSignup();
          const { data: dm2, error: dmErr } = await supabase.from('department_memberships').select('department_id').eq('user_id', uid);
          if (dmErr) throw dmErr;
          ids = (dm2 ?? []).map((x) => x.department_id);
        }
      }

      const myDeps = (dp.data ?? []).filter((d) => ids.includes(d.id)) as Department[];

      if (!myDeps.length) throw new Error('บัญชีนี้ยังไม่ได้ผูกกับหน่วยงาน กรุณาตรวจสอบข้อมูลการสมัคร');
      if (!(w.data ?? []).length) throw new Error('ยังไม่มีคลังยาที่เปิดใช้งาน');

      setProfile(p.data as Profile);
      setDepartments(myDeps);
      setDepartmentId((old) => (myDeps.some((d) => d.id === old) ? old : myDeps[0].id));
      setWarehouses(w.data as Warehouse[]);
      setWarehouseId((old) => ((w.data ?? []).some((x) => x.id === old) ? old : w.data![0].id));
    } catch (e: any) {
      resetUserData();
      setAccessError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let alive = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) setAccessError(friendlyError(error));
        const uid = data.session?.user.id ?? null;
        setUserId(uid);
        setSessionReady(true);
        if (uid) void loadUser(uid);
      })
      .catch((error) => {
        if (!alive) return;
        setSessionReady(true);
        setAccessError(friendlyError(error));
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (suppressAuthEventsRef.current) return;
      if (event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') return;

      const uid = session?.user.id ?? null;
      // กลับมาเปิดแอปแล้ว Supabase ส่ง SIGNED_IN ซ้ำ — ผู้ใช้เดิมไม่ต้องรีเซ็ตหน้าจอ/ตะกร้า
      if (event === 'SIGNED_IN' && uid && uid === currentUidRef.current) return;

      setUserId(uid);
      setProfile(null);
      if (uid) {
        window.setTimeout(() => void loadUser(uid), 0);
      } else {
        resetUserData();
        onSignedOutRef.current?.();
      }
    });

    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, [loadUser]);

  /** คืนข้อความ error หรือ null เมื่อสำเร็จ */
  const signIn = async (emailRaw: string, password: string): Promise<string | null> => {
    try {
      const email = emailRaw.trim().toLowerCase();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (!data.user) throw new Error('ไม่พบข้อมูลบัญชีผู้ใช้');

      const { data: p, error: profileError } = await supabase
        .from('profiles')
        .select('requested_department_id,is_active')
        .eq('id', data.user.id)
        .maybeSingle();
      if (profileError) throw profileError;
      if (!p || !p.is_active) throw new Error('บัญชีนี้ยังไม่ได้เปิดใช้งาน');
      if (p.requested_department_id) await completeSignup();
      return null;
    } catch (e: any) {
      return friendlyError(e);
    }
  };

  /** เข้าด้วยรหัสพนักงาน (Edge Function employee-login) */
  const signInWithEmployeeCode = (employeeCode: string): Promise<string | null> => employeeLogin(employeeCode);

  /** เข้าด้วย Google (Gmail) — เบราว์เซอร์จะถูกพาไปหน้า Google แล้วกลับมาที่แอป */
  const signInWithGoogle = async (): Promise<string | null> => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) {
      return friendlyError(error);
    }
    return null;
  };

  const loadSignupDepartments = async (): Promise<{ data: Department[]; error: string | null }> => {
    try {
      const { data, error } = await supabase
        .from('departments')
        .select('id,code,name_th,dept_type')
        .eq('is_active', true)
        .order('code');
      if (error) throw error;
      return { data: (data ?? []) as Department[], error: null };
    } catch (e: any) {
      return { data: [], error: `โหลดหน่วยงานไม่สำเร็จ: ${friendlyError(e)}` };
    }
  };

  /** คืนข้อความ error หรือ null เมื่อสำเร็จ */
  const signUp = async (f: SignupForm, validDepartmentIds: string[]): Promise<string | null> => {
    const fullName = f.full_name.trim();
    const employeeCode = f.employee_code.trim();
    const email = f.email.trim().toLowerCase();

    if (!fullName || !employeeCode || !email || !f.department_id || !f.password || !f.confirm_password)
      return 'กรุณากรอกข้อมูลให้ครบทุกช่อง';
    if (f.password.length < 8) return 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร';
    if (f.password !== f.confirm_password) return 'รหัสผ่านและการยืนยันไม่ตรงกัน';
    if (!validDepartmentIds.includes(f.department_id)) return 'หน่วยงานที่เลือกไม่ถูกต้อง';

    suppressAuthEventsRef.current = true;
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: f.password,
        options: {
          data: { full_name: fullName, employee_code: employeeCode, requested_department_id: f.department_id },
        },
      });
      if (error) throw error;
      if (!data.user) throw new Error('ไม่สามารถสร้างบัญชีผู้ใช้ได้');
      if (!data.session)
        throw new Error('สร้างบัญชีแล้ว แต่ยังไม่มี Session กรุณาปิด Confirm email ใน Supabase Authentication > Providers > Email');

      await completeSignup();
      setUserId(data.user.id);
      await loadUser(data.user.id);
      return null;
    } catch (e: any) {
      return friendlyError(e);
    } finally {
      suppressAuthEventsRef.current = false;
    }
  };

  const signOut = async (): Promise<string | null> => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUserId(null);
      resetUserData();
      setAccessError(null);
      onSignedOutRef.current?.();
      return null;
    } catch (e: any) {
      return friendlyError(e);
    }
  };

  return {
    sessionReady,
    userId,
    profile,
    departments,
    warehouses,
    departmentId,
    setDepartmentId,
    warehouseId,
    setWarehouseId,
    loading,
    accessError,
    signIn,
    signInWithEmployeeCode,
    signInWithGoogle,
    signUp,
    signOut,
    loadSignupDepartments,
  };
}
