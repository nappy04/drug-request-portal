import { useState } from 'react';
import { HistoryList } from '@/components/history/HistoryList';
import { ReceiveDialog } from '@/components/history/ReceiveDialog';
import type { useHistory } from '@/hooks/useHistory';
import type { Req } from '@/lib/types';

type Props = { data: ReturnType<typeof useHistory>; onNew: () => void };

export function HistoryPage({ data, onNew }: Props) {
  const [target, setTarget] = useState<Req | null>(null);

  return (
    <div className="h-full overflow-y-auto overscroll-contain">
      <div className="mx-auto max-w-2xl px-4 py-4">
        <HistoryList
          history={data.history}
          loading={data.loading}
          expanded={data.expanded}
          lineCache={data.lineCache}
          toReceive={data.toReceive}
          busy={data.confirming}
          onToggle={data.toggleLines}
          onReceive={setTarget}
          onNew={onNew}
        />
      </div>

      <ReceiveDialog
        req={target}
        busy={data.confirming}
        onCancel={() => setTarget(null)}
        onConfirm={async (r) => {
          setTarget(null);
          await data.confirmReceived(r);
        }}
      />
    </div>
  );
}
