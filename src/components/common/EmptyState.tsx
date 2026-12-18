import type { ReactNode } from 'react';

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center text-muted-foreground">
      {icon && <div className="mb-1 grid size-14 place-items-center rounded-2xl bg-muted [&_svg]:size-7">{icon}</div>}
      <p className="font-medium text-foreground">{title}</p>
      {children}
    </div>
  );
}
