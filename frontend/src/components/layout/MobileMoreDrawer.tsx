import React from 'react';
import type { ActiveTab } from '../../types/note';
import { useTheme } from '../../context/ThemeContext';
import { usePWA } from '../../context/PWAContext';

interface MobileMoreDrawerProps {
  isOpen: boolean;
  trashCount: number;
  reminderCount: number;
  onClose: () => void;
  onTabChange: (tab: ActiveTab) => void;
}

export const MobileMoreDrawer: React.FC<MobileMoreDrawerProps> = ({
  isOpen,
  trashCount,
  reminderCount,
  onClose,
  onTabChange,
}) => {
  const { toggleTheme } = useTheme();
  const { promptInstall, isInstalled } = usePWA();

  if (!isOpen) return null;

  const handleSelect = (tab: ActiveTab) => {
    onTabChange(tab);
    onClose();
  };

  return (
    <div
      id="moreBottomSheet"
      className="more-bottom-sheet-overlay"
      style={{ display: 'flex' }}
      onClick={(e) => {
        if ((e.target as HTMLElement).id === 'moreBottomSheet') onClose();
      }}
    >
      <div className="more-bottom-sheet-card">
        <div className="modal-drag-handle"></div>

        <div className="more-sheet-profile">
          <div className="avatar-circle">G</div>
          <div>
            <h4
              style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}
            >
              Gavi Engineer
            </h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
              user@notes-saver.internal
            </p>
          </div>
        </div>

        <div className="more-sheet-links-list">
          <div
            className="more-sheet-item"
            id="more-sheet-notifications"
            onClick={() => handleSelect('notifications')}
          >
            <div className="more-sheet-item-left">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              </svg>
              <span>Notifications</span>
            </div>
            {reminderCount > 0 && (
              <span className="nav-counter" style={{ display: 'inline-flex' }}>
                {reminderCount}
              </span>
            )}
          </div>

          <div className="more-sheet-item" onClick={() => handleSelect('trash')}>
            <div className="more-sheet-item-left">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
              <span>Trash Bin</span>
            </div>
            {trashCount > 0 && (
              <span className="nav-counter" style={{ display: 'inline-flex' }}>
                {trashCount}
              </span>
            )}
          </div>

          <div className="more-sheet-item" onClick={() => handleSelect('settings')}>
            <div className="more-sheet-item-left">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
              <span>Settings</span>
            </div>
          </div>

          <div className="more-sheet-item" onClick={() => handleSelect('help')}>
            <div className="more-sheet-item-left">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
                <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
              </svg>
              <span>Help & Support</span>
            </div>
          </div>

          {!isInstalled && (
            <div
              className="more-sheet-item"
              id="more-sheet-install"
              onClick={async () => {
                await promptInstall();
                onClose();
              }}
              style={{ color: 'var(--brand-primary)', fontWeight: 700 }}
            >
              <div className="more-sheet-item-left">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
                <span>Install Mobile App</span>
              </div>
            </div>
          )}

          <div
            className="more-sheet-item"
            onClick={() => {
              toggleTheme();
              onClose();
            }}
          >
            <div className="more-sheet-item-left">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
              <span>Toggle Theme (Dark / Light)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
