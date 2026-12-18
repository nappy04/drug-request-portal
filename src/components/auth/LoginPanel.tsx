import { useState } from 'react';
import { KeyRound, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GoogleButton } from './GoogleButton';
import { LoginForm } from './LoginForm';
import { EmployeeLoginForm } from './EmployeeLoginForm';
import { cn } from '@/lib/utils';

type Method = 'code' | 'google';
const METHOD_KEY = 'login-method';

type Props = {
  onEmail: (email: string, password: string) => Promise<string | null>;
  onEmployee: (employeeCode: string) => Promise<string | null>;
  onGoogle: () => Promise<string | null>;
  onRegister: () => void;
};

/** หน้าเลือกวิธีเข้า: รหัสพนักงาน หรือ Gmail/อีเมล (จำวิธีล่าสุดไว้) */
export function LoginPanel({ onEmail, onEmployee, onGoogle, onRegister }: Props) {
  const [method, setMethod] = useState<Method>(() => {
    try {
      return localStorage.getItem(METHOD_KEY) === 'google' ? 'google' : 'code';
    } catch {
      return 'code';
    }
  });

  const choose = (m: Method) => {
    setMethod(m);
    try {
      localStorage.setItem(METHOD_KEY, m);
    } catch {
      /* ignore */
    }
  };

  const tabs = [
    { id: 'code' as const, label: 'รหัสพนักงาน', icon: KeyRound },
    { id: 'google' as const, label: 'Gmail / อีเมล', icon: Mail },
  ];

  return (
    <div className="grid gap-5">
      <div>
        <h2 className="text-2xl font-semibold">เข้าสู่ระบบ</h2>
        <p className="mt-1 text-sm text-muted-foreground">เลือกวิธีเข้าใช้งาน</p>
      </div>

      <div role="tablist" className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={method === id}
            onClick={() => choose(id)}
            className={cn(
              'flex h-11 items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition',
              method === id ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
            )}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </div>

      {method === 'code' ? (
        <EmployeeLoginForm onSubmit={onEmployee} />
      ) : (
        <div className="grid gap-4">
          <GoogleButton onClick={onGoogle} />
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            หรือใช้อีเมลและรหัสผ่าน
            <span className="h-px flex-1 bg-border" />
          </div>
          <LoginForm onSubmit={onEmail} />
        </div>
      )}

      <p className="text-center text-sm text-muted-foreground">
        ยังไม่มีบัญชีผู้ใช้งาน?{' '}
        <Button type="button" variant="link" className="h-auto p-0" onClick={onRegister}>
          สมัครสมาชิก
        </Button>
      </p>
      <p className="text-center text-xs text-muted-foreground">หากมีปัญหาในการเข้าใช้งาน กรุณาติดต่อผู้ดูแลระบบ</p>
    </div>
  );
}
