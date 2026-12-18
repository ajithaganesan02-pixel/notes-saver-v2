import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getPendingSyncCount, processSyncQueue } from '../lib/syncEngine';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface PWAContextType {
  isOnline: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  pendingSyncCount: number;
  promptInstall: () => Promise<boolean>;
  triggerSync: () => Promise<{ synced: number; failed: number }>;
}

const PWAContext = createContext<PWAContextType | undefined>(undefined);

export const PWAProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);

  // Check if running in standalone PWA window
  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    setIsInstalled(isStandalone);
  }, []);

  // Register Service Worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          console.log('[PWA] Service Worker registered with scope:', reg.scope);
        })
        .catch((err) => {
          console.warn('[PWA] Service Worker registration failed:', err);
        });
    }
  }, []);

  // Listen for beforeinstallprompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      console.log('[PWA] App successfully installed!');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Listen for Online / Offline events
  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      console.log('[PWA] Back online, auto-triggering background sync...');
      const res = await processSyncQueue();
      const count = await getPendingSyncCount();
      setPendingSyncCount(count);
      if (res.synced > 0) {
        console.log(`[PWA] Automatically synced ${res.synced} offline items.`);
      }
    };

    const handleOffline = async () => {
      setIsOnline(false);
      const count = await getPendingSyncCount();
      setPendingSyncCount(count);
      console.log('[PWA] Device went offline. Local Dexie storage engaged.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check of pending sync count
    getPendingSyncCount().then(setPendingSyncCount);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<boolean> => {
    if (!deferredPrompt) {
      // In standalone or browser without install prompt, notify user
      return false;
    }
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    return outcome === 'accepted';
  }, [deferredPrompt]);

  const triggerSync = useCallback(async () => {
    const res = await processSyncQueue();
    const count = await getPendingSyncCount();
    setPendingSyncCount(count);
    return res;
  }, []);

  return (
    <PWAContext.Provider
      value={{
        isOnline,
        isInstallable: !!deferredPrompt,
        isInstalled,
        pendingSyncCount,
        promptInstall,
        triggerSync,
      }}
    >
      {children}
    </PWAContext.Provider>
  );
};

export const usePWA = (): PWAContextType => {
  const context = useContext(PWAContext);
  if (!context) {
    throw new Error('usePWA must be used within a PWAProvider');
  }
  return context;
};
