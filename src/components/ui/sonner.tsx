import { Toaster as Sonner, type ToasterProps } from 'sonner';

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="top-center"
      offset={{ top: 'calc(env(safe-area-inset-top) + 8px)' }}
      toastOptions={{
        classNames: {
          toast: '!rounded-xl !border !shadow-lg !font-sans',
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
