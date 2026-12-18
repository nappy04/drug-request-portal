import { PackageCheck } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import type { Req } from '@/lib/types';

type Props = { req: Req | null; busy: boolean; onCancel: () => void; onConfirm: (r: Req) => void };

export function ReceiveDialog({ req, busy, onCancel, onConfirm }: Props) {
  return (
    <AlertDialog open={!!req} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="grid size-14 place-items-center rounded-2xl bg-success/12 text-success">
            <PackageCheck className="size-7" />
          </div>
          <AlertDialogTitle>ยืนยันรับยาแล้ว?</AlertDialogTitle>
          <AlertDialogDescription>
            ใบเบิก <b className="text-foreground">{req?.req_no}</b>
            <br />
            กดยืนยันเมื่อได้รับยาครบตามที่คลังจ่ายแล้วเท่านั้น
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>ยังไม่ได้รับ</AlertDialogCancel>
          <AlertDialogAction className="bg-success hover:bg-success/90" disabled={busy} onClick={() => req && onConfirm(req)}>
            ยืนยันรับยา
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
