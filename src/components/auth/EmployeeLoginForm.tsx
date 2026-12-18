import { useState } from 'react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { FormField, InlineAlert } from '@/components/common/FormField';
import { EMPLOYEE_CODE_LENGTH } from '@/lib/employee-login';

type Props = { onSubmit: (employeeCode: string) => Promise<string | null> };

/** เข้าด้วยรหัสพนักงาน 4 หลัก (ตรวจอัตโนมัติเมื่อกรอกครบ) */
export function EmployeeLoginForm({ onSubmit }: Props) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (c: string) => {
    if (busy) return;
    if (c.length !== EMPLOYEE_CODE_LENGTH) return setError(`กรอกรหัสพนักงาน ${EMPLOYEE_CODE_LENGTH} หลักให้ครบ`);
    setBusy(true);
    setError(null);
    const err = await onSubmit(c);
    if (err) {
      setError(err);
      setCode('');
    }
    setBusy(false);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submit(code);
      }}
      className="grid gap-4"
    >
      <FormField label={`รหัสพนักงาน ${EMPLOYEE_CODE_LENGTH} หลัก`}>
        <InputOTP
          value={code}
          onChange={(v) => {
            setCode(v);
            setError(null);
          }}
          onComplete={(v) => void submit(v)}
          maxLength={EMPLOYEE_CODE_LENGTH}
          pattern={REGEXP_ONLY_DIGITS}
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          disabled={busy}
          containerClassName="justify-between"
          aria-label={`รหัสพนักงาน ${EMPLOYEE_CODE_LENGTH} หลัก`}
        >
          <InputOTPGroup className="w-full justify-between">
            {Array.from({ length: EMPLOYEE_CODE_LENGTH }, (_, i) => (
              <InputOTPSlot key={i} index={i} className="h-16 w-16 text-3xl" />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </FormField>

      {error && (
        <InlineAlert>
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </InlineAlert>
      )}

      <Button type="submit" size="lg" disabled={busy || code.length !== EMPLOYEE_CODE_LENGTH}>
        {busy && <Loader2 className="animate-spin" />}
        {busy ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
        {!busy && <ArrowRight />}
      </Button>
    </form>
  );
}
