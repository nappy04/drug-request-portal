import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';

/** หน้าจอข้อความกลางจอ (ตั้งค่าไม่ครบ / ไม่มีสิทธิ์) */
export function StatusScreen({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="grid h-full place-items-center p-6">
      <Card className="w-full max-w-sm py-8 text-center">
        <CardContent className="flex flex-col items-center gap-3">
          <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary [&_svg]:size-7">{icon}</div>
          <h1 className="text-lg font-semibold">{title}</h1>
          <div className="w-full text-sm text-muted-foreground">{children}</div>
        </CardContent>
      </Card>
    </div>
  );
}
