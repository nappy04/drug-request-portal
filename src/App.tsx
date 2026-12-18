import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Toaster } from '@/components/ui/sonner';
import { AuthPage } from '@/components/auth/AuthPage';
import { InstallDialog } from '@/components/common/InstallDialog';
import { LoadingScreen } from '@/components/common/LoadingScreen';
import { StatusScreen } from '@/components/common/StatusScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav, type Tab } from '@/components/layout/BottomNav';
import { HistoryPage } from '@/pages/HistoryPage';
import { NewRequestPage } from '@/pages/NewRequestPage';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useCatalog } from '@/hooks/useCatalog';
import { useHistory } from '@/hooks/useHistory';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { notify } from '@/lib/notify';
import { isSupabaseConfigured } from '@/lib/supabase';

export default function App() {
  const auth = useAuth();
  const { userId, profile } = auth;
  const ready = !!(userId && profile);

  const active = ready;

  const [tab, setTab] = useState<Tab>('new');
  const pwa = usePwaInstall();

  const onCatalogError = useCallback((m: string) => notify.error(m), []);
  const catalog = useCatalog(active, auth.warehouseId, onCatalogError);
  const cart = useCart(catalog.drugs);
  const history = useHistory(active, auth.departments, tab === 'history', notify);

  // ออกจากระบบ/สลับผู้ใช้ → ล้างข้อมูลที่โหลดไว้ (ตะกร้าล้างเฉพาะตอนออกจากระบบจริง)
  const prevUid = useRef<string | null>(null);
  useEffect(() => {
    if (prevUid.current && prevUid.current !== userId) {
      catalog.reset();
      history.reset();
      if (!userId) {
        cart.clear();
        setTab('new');
      }
    }
    prevUid.current = userId;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const signOut = async () => {
    const err = await auth.signOut();
    if (err) notify.error(err);
  };

  let screen: React.ReactNode;

  if (!isSupabaseConfigured) {
    screen = (
      <StatusScreen icon={<Package />} title="ตั้งค่าการเชื่อมต่อ Supabase">
        สร้างไฟล์ .env.local และกำหนด VITE_SUPABASE_URL และ VITE_SUPABASE_ANON_KEY
      </StatusScreen>
    );
  } else if (!auth.sessionReady) {
    screen = <LoadingScreen text="กำลังตรวจสอบการเข้าสู่ระบบ…" />;
  } else if (!userId) {
    screen = <AuthPage auth={auth} />;
  } else if (!profile && !auth.loading) {
    screen = (
      <StatusScreen icon={<AlertCircle />} title="ยังไม่มีสิทธิ์เข้าใช้งาน">
        <p className="mb-4">{auth.accessError ?? 'ไม่สามารถโหลดข้อมูลผู้ใช้ได้'}</p>
        <Button className="w-full" onClick={signOut}>
          ออกจากระบบ
        </Button>
      </StatusScreen>
    );
  } else if (!profile) {
    screen = <LoadingScreen text="กำลังโหลดข้อมูลผู้ใช้…" />;
  } else {
    const dept = auth.departments.find((d) => d.id === auth.departmentId);
    screen = (
      <div className="flex h-full flex-col">
        <AppHeader
          title={tab === 'new' ? 'เบิกยา' : 'ประวัติใบเบิก'}
          subtitle={dept?.name_th}
          userName={profile.full_name}
          canInstall={pwa.canInstall}
          onInstall={pwa.install}
          onRefresh={tab === 'history' ? () => void history.load() : undefined}
          refreshing={history.loading}
          onSignOut={signOut}
        />

        <main className="relative min-h-0 flex-1" key={tab}>
          {tab === 'new' ? (
            <NewRequestPage
              catalog={catalog}
              cart={cart}
              departments={auth.departments}
              warehouses={auth.warehouses}
              departmentId={auth.departmentId}
              warehouseId={auth.warehouseId}
              onDepartment={auth.setDepartmentId}
              onWarehouse={auth.setWarehouseId}
              onSubmitted={() => {
                setTab('history');
                void history.load();
              }}
            />
          ) : (
            <HistoryPage data={history} onNew={() => setTab('new')} />
          )}
        </main>

        <BottomNav tab={tab} onChange={setTab} badge={history.toReceive} />
        <InstallDialog open={pwa.helpOpen} onOpenChange={pwa.setHelpOpen} />
      </div>
    );
  }

  return (
    <>
      {screen}
      <Toaster />
    </>
  );
}
