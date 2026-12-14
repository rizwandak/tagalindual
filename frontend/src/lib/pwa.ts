import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferredInstallEvent: BeforeInstallPromptEvent | null = null;
const listeners = new Set<(canInstall: boolean) => void>();

export function registerPwaServiceWorker() {
  if (typeof window === 'undefined') return;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallEvent = e as BeforeInstallPromptEvent;
    listeners.forEach((fn) => fn(true));
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallEvent = null;
    listeners.forEach((fn) => fn(false));
  });

  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.warn('[Tagalindual PWA] SW register skipped:', err);
      });
    });
  }
}

export function usePwaInstall() {
  const [canInstall, setCanInstall] = useState(Boolean(deferredInstallEvent));

  useEffect(() => {
    const handler = (next: boolean) => setCanInstall(next);
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  const promptInstall = async () => {
    if (!deferredInstallEvent) return false;
    await deferredInstallEvent.prompt();
    const { outcome } = await deferredInstallEvent.userChoice;
    if (outcome === 'accepted') {
      deferredInstallEvent = null;
      listeners.forEach((fn) => fn(false));
      return true;
    }
    return false;
  };

  return { canInstall, promptInstall };
}
