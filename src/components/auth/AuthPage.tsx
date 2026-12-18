import { useState } from 'react';
import { AuthLayout } from './AuthLayout';
import { LoginPanel } from './LoginPanel';
import { RegisterForm } from './RegisterForm';
import type { useAuth } from '@/hooks/useAuth';
import { notify } from '@/lib/notify';

type Auth = ReturnType<typeof useAuth>;

export function AuthPage({ auth }: { auth: Auth }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  return (
    <AuthLayout>
      {mode === 'login' ? (
        <LoginPanel
          onEmail={auth.signIn}
          onEmployee={auth.signInWithEmployeeCode}
          onGoogle={auth.signInWithGoogle}
          onRegister={() => setMode('register')}
        />
      ) : (
        <RegisterForm
          loadDepartments={auth.loadSignupDepartments}
          onSubmit={async (form, ids) => {
            const err = await auth.signUp(form, ids);
            if (!err) notify.success('สมัครสมาชิกสำเร็จ ยินดีต้อนรับเข้าสู่ระบบ');
            return err;
          }}
          onSwitch={() => setMode('login')}
        />
      )}
    </AuthLayout>
  );
}
