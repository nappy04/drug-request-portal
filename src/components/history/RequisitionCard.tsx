import { Check, ChevronDown, Clock3, MessageSquareText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from './StatusBadge';
import { fmtDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Req, ReqLine } from '@/lib/types';

type Props = {
  req: Req;
  expanded: boolean;
  lines?: ReqLine[];
  busy: boolean;
  onToggle: () => void;
  onReceive: () => void;
};

export function RequisitionCard({ req: r, expanded, lines, busy, onToggle, onReceive }: Props) {
  const attention = r.status === 'issued';
  const showIssued = r.status === 'issued' || r.status === 'received';

  return (
    <article className={cn('overflow-hidden rounded-2xl border bg-card shadow-xs', attention && 'border-success/50 ring-1 ring-success/30')}>
      <button type="button" onClick={onToggle} aria-expanded={expanded} className="grid w-full gap-2 p-4 text-left outline-none focus-visible:bg-accent/40">
        <div className="flex items-start justify-between gap-2">
          <b className="font-mono text-[15px]">{r.req_no}</b>
          <StatusBadge status={r.status} />
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock3 className="size-3.5" />
            {fmtDateTime(r.created_at)}
          </span>
          <span>{r.line_count} รายการ</span>
          {r.priority === 'urgent' && <Badge variant="destructive">เร่งด่วน</Badge>}
        </div>

        {r.review_note && (
          <p className="flex items-start gap-1.5 rounded-lg bg-muted px-3 py-2 text-xs">
            <MessageSquareText className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
            <span>หมายเหตุจากคลัง: {r.review_note}</span>
          </p>
        )}

        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
          {expanded ? 'ซ่อนรายละเอียด' : 'ดูรายละเอียด'}
          <ChevronDown className={cn('size-4 transition-transform', expanded && 'rotate-180')} />
        </span>
      </button>

      {expanded && (
        <div className="grid gap-2 border-t bg-muted/40 px-4 py-3">
          {!lines ? (
            <>
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
            </>
          ) : (
            lines.map((l) => (
              <div key={l.id} className="flex items-start justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <b className="font-medium">{l.drug_name}</b>
                  <small className="block text-xs text-muted-foreground">
                    {l.drug_code} · {l.base_unit}
                  </small>
                </div>
                <span className="shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                  ขอ {l.qty_requested}
                  {showIssued && (
                    <b className="block text-sm text-foreground">จ่าย {l.qty_issued}</b>
                  )}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {attention && (
        <div className="border-t p-3">
          <Button variant="success" size="lg" className="w-full" disabled={busy} onClick={onReceive}>
            <Check /> ยืนยันรับยาแล้ว
          </Button>
        </div>
      )}
    </article>
  );
}
