import { Share } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function InstallDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>ติดตั้งเป็นแอป</DialogTitle>
          <DialogDescription>เปิดแบบเต็มจอ ไม่มีแถบเบราว์เซอร์</DialogDescription>
        </DialogHeader>
        <ol className="grid gap-3 text-sm">
          {[
            <>กดปุ่ม <Share className="mx-0.5 inline size-4 align-text-bottom" /> <b>แชร์</b> ที่แถบด้านล่างของ Safari</>,
            <>เลือก <b>เพิ่มลงในหน้าจอโฮม</b></>,
            <>กด <b>เพิ่ม</b> แล้วเปิดจากไอคอน “เบิกยา” บนหน้าจอโฮม</>,
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/12 text-xs font-semibold text-primary">{i + 1}</span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>เข้าใจแล้ว</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
