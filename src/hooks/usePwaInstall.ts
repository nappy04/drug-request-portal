import { useEffect, useState } from 'react';
import { detectStandalone, isIOS, type InstallEvent } from '@/lib/pwa';

export function usePwaInstall() {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [standalone, setStandalone] = useState(detectStandalone);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as InstallEvent);
    };
    const onInstalled = () => {
      setEvt(null);
      setStandalone(true);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const canInstall = !standalone && (!!evt || isIOS);

  const install = () => {
    if (evt) {
      void evt.prompt();
      setEvt(null);
    } else {
      setHelpOpen(true);
    }
  };

  return { canInstall, install, helpOpen, setHelpOpen };
}
