import { ClipboardList, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export type Tab = 'new' | 'history';

type Props = { tab: Tab; onChange: (t: Tab) => void; badge: number };

export function BottomNav({ tab, onChange, badge }: Props) {
  const items = [
    { id: 'new' as const, label: 'เบิกยา', icon: Plus, badge: 0 },
    { id: 'history' as const, label: 'ประวัติ', icon: ClipboardList, badge },
  ];

  return (
    <nav className="hide-on-kb z-30 shrink-0 border-t bg-card/95 pb-[max(0.25rem,env(safe-area-inset-bottom))] backdrop-blur">
      <div className="mx-auto grid max-w-2xl grid-cols-2">
        {items.map(({ id, label, icon: Icon, badge: n }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={active ? 'page' : undefined}
              className={cn('relative flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors', active ? 'text-primary' : 'text-muted-foreground')}
            >
              <span className={cn('relative grid h-7 w-14 place-items-center rounded-full transition-colors', active && 'bg-primary/12')}>
                <Icon className="size-5" />
                {n > 0 && (
                  <i className="absolute -top-1 right-1.5 grid min-w-4.5 place-items-center rounded-full bg-destructive px-1 text-[10px] leading-4.5 font-semibold text-white not-italic">
                    {n}
                  </i>
                )}
              </span>
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
