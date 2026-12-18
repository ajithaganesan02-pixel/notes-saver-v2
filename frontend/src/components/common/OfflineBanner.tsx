import React, { useEffect, useState } from 'react';
import { usePWA } from '../../context/PWAContext';

export const OfflineBanner: React.FC = () => {
  const { isOnline, pendingSyncCount, triggerSync } = usePWA();
  const [showRestoredNotice, setShowRestoredNotice] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  useEffect(() => {
    if (isOnline) {
      setShowRestoredNotice(true);
      const timer = setTimeout(() => setShowRestoredNotice(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [isOnline]);

  const handleManualSync = async () => {
    setIsSyncing(true);
    await triggerSync();
    setIsSyncing(false);
  };

  // If online and no restored notice, render nothing
  if (isOnline && !showRestoredNotice) {
    return null;
  }

  return (
    <div
      id="pwaOfflineToastBanner"
      style={{
        position: 'fixed',
        bottom: '76px',
        right: '20px',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '8px 16px',
        borderRadius: '30px',
        background: isOnline ? 'rgba(16, 185, 129, 0.95)' : 'rgba(245, 158, 11, 0.95)',
        backdropFilter: 'blur(10px)',
        color: '#ffffff',
        boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
        fontSize: '0.82rem',
        fontWeight: 600,
        transition: 'all 0.3s ease',
        animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {isOnline ? (
        <>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M5 12.55a11 11 0 0 1 14.08 0"></path>
            <path d="M1.42 9a16 16 0 0 1 21.16 0"></path>
            <path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path>
            <line x1="12" y1="20" x2="12.01" y2="20"></line>
          </svg>
          <span>Back Online · Synced with Server</span>
        </>
      ) : (
        <>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <line x1="1" y1="1" x2="23" y2="23"></line>
            <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"></path>
            <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"></path>
            <path d="M10.71 5.05A16 16 0 0 1 22.58 9"></path>
            <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"></path>
            <path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path>
            <line x1="12" y1="20" x2="12.01" y2="20"></line>
          </svg>
          <span>Offline Mode · Saved to Local Storage</span>
          {pendingSyncCount > 0 && (
            <span
              style={{
                background: 'rgba(0,0,0,0.25)',
                padding: '2px 8px',
                borderRadius: '12px',
                fontSize: '0.75rem',
              }}
            >
              {pendingSyncCount} pending
            </span>
          )}
          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '12px',
              padding: '3px 8px',
              color: '#ffffff',
              cursor: 'pointer',
              fontSize: '0.75rem',
              fontWeight: 700,
            }}
          >
            {isSyncing ? 'Syncing...' : 'Retry'}
          </button>
        </>
      )}
    </div>
  );
};
