import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = { value: string; onChange: (v: string) => void; className?: string };

export function DrugSearch({ value, onChange, className }: Props) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="ค้นหาชื่อยา รหัสยา หรือความแรง"
        enterKeyHint="search"
        className="h-12 w-full rounded-xl border border-input bg-card pr-11 pl-11 text-base shadow-xs transition-[box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="ล้างคำค้น"
          className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-accent"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
