import { Loader2 } from 'lucide-react';

export function LoadingScreen({ text }: { text: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-muted-foreground">
      <Loader2 className="size-8 animate-spin text-primary" />
      <p className="text-sm">{text}</p>
    </div>
  );
}
