import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField, InlineAlert } from '@/components/common/FormField';

type Props = { onSubmit: (email: string, password: string) => Promise<string | null> };

/** ฟอร์มอีเมล + รหัสผ่าน */
export function LoginForm({ onSubmit }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handle = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    const err = await onSubmit(String(fd.get('email') || ''), String(fd.get('password') || ''));
    if (err) setError(err);
    setBusy(false);
  };

  return (
    <form onSubmit={handle} className="grid gap-4">
      <FormField label="อีเมล" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="username" inputMode="email" placeholder="name@hospital.go.th" required />
      </FormField>
      <FormField label="รหัสผ่าน" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" placeholder="กรอกรหัสผ่าน" required />
      </FormField>

      {error && (
        <InlineAlert>
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </InlineAlert>
      )}

      <Button type="submit" size="lg" disabled={busy}>
        {busy && <Loader2 className="animate-spin" />}
        {busy ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
        {!busy && <ArrowRight />}
      </Button>
    </form>
  );
}
