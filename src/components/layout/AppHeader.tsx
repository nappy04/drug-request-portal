import { Download, LogOut, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Props = {
  title: string;
  subtitle?: string;
  userName?: string;
  canInstall: boolean;
  onInstall: () => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  onSignOut: () => void;
};

export function AppHeader({ title, subtitle, userName, canInstall, onInstall, onRefresh, refreshing, onSignOut }: Props) {
  return (
    <header className="pt-safe z-30 shrink-0 border-b bg-card/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-2xl items-center gap-3 px-4">
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg leading-tight font-semibold">{title}</h1>
          {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
        </div>

        {canInstall && (
          <Button variant="ghost" size="icon" onClick={onInstall} aria-label="ติดตั้งเป็นแอป" title="ติดตั้งเป็นแอป">
            <Download />
          </Button>
        )}
        {onRefresh && (
          <Button variant="ghost" size="icon" onClick={onRefresh} aria-label="รีเฟรช">
            <RefreshCw className={cn(refreshing && 'animate-spin')} />
          </Button>
        )}
        <Button variant="ghost" size="icon" onClick={onSignOut} aria-label="ออกจากระบบ" title={userName ?? 'ออกจากระบบ'}>
          <LogOut />
        </Button>
      </div>
    </header>
  );
}
