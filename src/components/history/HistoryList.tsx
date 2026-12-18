import { useMemo, useState } from 'react';
import { ClipboardList, PackageCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { RequisitionCard } from './RequisitionCard';
import { cn } from '@/lib/utils';
import type { Req, ReqLine } from '@/lib/types';

type Filter = 'all' | 'receive' | 'progress' | 'done';

const FILTERS: { id: Filter; label: string; match: (r: Req) => boolean }[] = [
  { id: 'all', label: 'ทั้งหมด', match: () => true },
  { id: 'receive', label: 'รอยืนยันรับ', match: (r) => r.status === 'issued' },
  { id: 'progress', label: 'กำลังดำเนินการ', match: (r) => ['draft', 'submitted', 'approved', 'issuing'].includes(r.status) },
  { id: 'done', label: 'เสร็จสิ้น', match: (r) => ['received', 'rejected', 'cancelled'].includes(r.status) },
];

type Props = {
  history: Req[];
  loading: boolean;
  expanded: string | null;
  lineCache: Record<string, ReqLine[]>;
  toReceive: number;
  busy: boolean;
  onToggle: (r: Req) => void;
  onReceive: (r: Req) => void;
  onNew: () => void;
};

export function HistoryList({ history, loading, expanded, lineCache, toReceive, busy, onToggle, onReceive, onNew }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const rows = useMemo(() => history.filter(FILTERS.find((f) => f.id === filter)!.match), [history, filter]);

  if (loading && !history.length) {
    return (
      <div className="grid gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (!history.length) {
    return (
      <EmptyState icon={<ClipboardList />} title="ยังไม่มีประวัติใบเบิก">
        <Button className="mt-3" onClick={onNew}>
          สร้างใบเบิกแรก
        </Button>
      </EmptyState>
    );
  }

  return (
    <div className="grid gap-3">
      {toReceive > 0 && (
        <button
          type="button"
          onClick={() => setFilter('receive')}
          className="flex items-center gap-3 rounded-2xl bg-success/12 px-4 py-3 text-left text-sm font-medium text-success"
        >
          <PackageCheck className="size-5 shrink-0" />
          มี {toReceive} ใบที่คลังจ่ายยาแล้ว กรุณากดยืนยันรับยา
        </button>
      )}

      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={cn(
              'h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition',
              filter === f.id ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-accent'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyState title="ไม่มีใบเบิกในหมวดนี้" />
      ) : (
        rows.map((r) => (
          <RequisitionCard
            key={r.id}
            req={r}
            expanded={expanded === r.id}
            lines={lineCache[r.id]}
            busy={busy}
            onToggle={() => onToggle(r)}
            onReceive={() => onReceive(r)}
          />
        ))
      )}
    </div>
  );
}
