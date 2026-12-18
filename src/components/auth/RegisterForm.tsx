import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FormField, InlineAlert } from '@/components/common/FormField';
import { emptySignupForm } from '@/hooks/useAuth';
import type { Department, SignupForm } from '@/lib/types';

type Props = {
  loadDepartments: () => Promise<{ data: Department[]; error: string | null }>;
  onSubmit: (form: SignupForm, validDepartmentIds: string[]) => Promise<string | null>;
  onSwitch: () => void;
};

export function RegisterForm({ loadDepartments, onSubmit, onSwitch }: Props) {
  const [form, setForm] = useState<SignupForm>(emptySignupForm);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loadingDeps, setLoadingDeps] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadDepartments().then(({ data, error }) => {
      if (!alive) return;
      setDepartments(data);
      if (error) setError(error);
      setLoadingDeps(false);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (k: keyof SignupForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handle = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const err = await onSubmit(form, departments.map((d) => d.id));
    if (err) setError(err);
    setBusy(false);
  };

  return (
    <form onSubmit={handle} className="grid gap-4">
      <div>
        <h2 className="text-2xl font-semibold">สมัครสมาชิก</h2>
        <p className="mt-1 text-sm text-muted-foreground">ลงทะเบียนเพื่อเข้าใช้งานระบบเบิกยา</p>
      </div>

      <FormField label="ชื่อ-นามสกุล" htmlFor="full_name">
        <Input id="full_name" value={form.full_name} onChange={set('full_name')} placeholder="กรอกชื่อและนามสกุล" autoComplete="name" required />
      </FormField>
      <FormField label="รหัสพนักงาน" htmlFor="employee_code">
        <Input id="employee_code" value={form.employee_code} onChange={set('employee_code')} placeholder="กรอกรหัสพนักงาน" required />
      </FormField>
      <FormField label="หน่วยงานที่สังกัด">
        <Select value={form.department_id} onValueChange={(v) => setForm((f) => ({ ...f, department_id: v }))} disabled={loadingDeps}>
          <SelectTrigger>
            <SelectValue placeholder={loadingDeps ? 'กำลังโหลดหน่วยงาน…' : 'เลือกหน่วยงาน'} />
          </SelectTrigger>
          <SelectContent>
            {departments.map((d) => (
              <SelectItem key={d.id} value={d.id}>
                {d.code} — {d.name_th}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField label="อีเมล" htmlFor="reg_email">
        <Input id="reg_email" type="email" value={form.email} onChange={set('email')} placeholder="name@hospital.go.th" autoComplete="email" inputMode="email" required />
      </FormField>
      <FormField label="รหัสผ่าน" htmlFor="reg_password">
        <Input id="reg_password" type="password" value={form.password} onChange={set('password')} placeholder="อย่างน้อย 8 ตัวอักษร" autoComplete="new-password" minLength={8} required />
      </FormField>
      <FormField label="ยืนยันรหัสผ่าน" htmlFor="reg_confirm">
        <Input id="reg_confirm" type="password" value={form.confirm_password} onChange={set('confirm_password')} placeholder="กรอกรหัสผ่านอีกครั้ง" autoComplete="new-password" minLength={8} required />
      </FormField>

      {error && (
        <InlineAlert>
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </InlineAlert>
      )}

      <Button type="submit" size="lg" disabled={busy || loadingDeps || !departments.length}>
        {busy && <Loader2 className="animate-spin" />}
        {busy ? 'กำลังสมัครสมาชิก…' : 'ยืนยันสมัครสมาชิก'}
        {!busy && <ArrowRight />}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        มีบัญชีอยู่แล้ว?{' '}
        <Button type="button" variant="link" className="h-auto p-0" onClick={onSwitch} disabled={busy}>
          กลับเข้าสู่ระบบ
        </Button>
      </p>
    </form>
  );
}
