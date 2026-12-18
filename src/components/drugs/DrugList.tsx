import { SearchX, PackageOpen } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { DrugCard } from './DrugCard';
import type { CartItem, Drug } from '@/lib/types';

type Props = {
  drugs: Drug[];
  stock: Record<string, number> | null;
  cart: Record<string, CartItem>;
  loading: boolean;
  hasQuery: boolean;
  pageLimit: number;
  onAdd: (d: Drug) => void;
  onChangeMode: (d: Drug) => void;
  onQty: (id: string, n: number) => void;
  onRemove: (id: string) => void;
};

export function DrugListSkeleton() {
  return (
    <div className="grid gap-2.5">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-2xl border bg-card p-3.5">
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="size-11 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function DrugList({ drugs, stock, cart, loading, hasQuery, pageLimit, onAdd, onChangeMode, onQty, onRemove }: Props) {
  if (loading) return <DrugListSkeleton />;

  if (!drugs.length) {
    return hasQuery || !stock ? (
      <EmptyState icon={<SearchX />} title="ไม่พบรายการยาที่ค้นหา">
        <p className="text-sm">ลองค้นด้วยชื่อสามัญ รหัสยา หรือความแรง</p>
      </EmptyState>
    ) : (
      <EmptyState icon={<PackageOpen />} title="ยังไม่มียาคงเหลือในคลังนี้" />
    );
  }

  return (
    <div className="grid gap-2.5">
      {drugs.map((d) => (
        <DrugCard
          key={d.id}
          drug={d}
          stock={stock ? (stock[d.id] ?? 0) : null}
          item={cart[d.id]}
          onAdd={() => onAdd(d)}
          onChangeMode={() => onChangeMode(d)}
          onQty={(n) => onQty(d.id, n)}
          onRemove={() => onRemove(d.id)}
        />
      ))}
      {drugs.length === pageLimit && (
        <p className="py-3 text-center text-xs text-muted-foreground">แสดง {pageLimit} รายการแรก พิมพ์ค้นหาให้เฉพาะเจาะจงขึ้น</p>
      )}
    </div>
  );
}
