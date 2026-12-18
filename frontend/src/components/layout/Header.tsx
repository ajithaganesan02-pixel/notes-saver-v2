import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { usePWA } from '../../context/PWAContext';
import { formatNoteDate } from '../../utils/date';
import type { NotificationItem } from '../../types/note';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  unreadCount: number;
  recentNotifications?: NotificationItem[];
  onOpenNotifications: () => void;
  onGoHome: () => void;
  onGoSettings: () => void;
  onMarkAllRead?: () => void;
  onSelectNotificationNote?: (noteId: number) => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  unreadCount,
  recentNotifications = [],
  onOpenNotifications,
  onGoHome,
  onGoSettings,
  onMarkAllRead,
  onSelectNotificationNote,
}) => {
  const { theme, toggleTheme } = useTheme();
  const { isOnline, isInstalled, promptInstall, pendingSyncCount } = usePWA();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <header className="top-navbar">
      {/* Mobile Brand Header */}
      <div className="mobile-brand-pill" onClick={onGoHome}>
        <div className="brand-icon-box">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
          </svg>
        </div>
        <span>Notes Saver</span>
      </div>

      {/* PWA Offline Badge */}
      <div
        id="offlineStatusBadge"
        className="offline-status-badge"
        style={{ display: !isOnline ? 'inline-flex' : 'none' }}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        >
          <path d="M1 1l22 22M16.72 11.06A10.94 10.94 0 0 1 19 12.55M5 12.55a10.94 10.94 0 0 1 5.17-2.39M10.71 5.05A16 16 0 0 1 22.58 9M1.42 9a15.91 15.91 0 0 1 4.7-2.88M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01" />
        </svg>
        <span>Offline · Saved Locally {pendingSyncCount > 0 ? `(${pendingSyncCount})` : ''}</span>
      </div>

      {/* Search Input Box */}
      <div className="search-box-wrap">
        <svg
          className="search-icon-svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          type="text"
          id="search-input-field"
          className="search-input"
          placeholder="Search your notes..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="top-nav-actions">
        {/* PWA Install Button (Desktop & Mobile Browser) */}
        {!isInstalled && (
          <button
            id="pwaInstallHeaderBtn"
            onClick={promptInstall}
            className="pwa-install-header-btn"
            title="Install Notes Saver as App"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: '20px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-card)',
              color: 'var(--brand-primary)',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              transition: 'all 0.2s ease',
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            <span>Install App</span>
          </button>
        )}

        {/* Theme toggle button (Sun / Moon) */}
        <button
          className="icon-circle-btn"
          id="theme-toggle-btn"
          onClick={toggleTheme}
          title="Toggle Dark / Light Theme"
        >
          {theme === 'dark' ? (
            <svg
              id="theme-sun-icon"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
          ) : (
            <svg
              id="theme-moon-icon"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          )}
        </button>

        {/* Notifications button with badge & live dropdown panel */}
        <div style={{ position: 'relative' }}>
          <button
            className="icon-circle-btn"
            id="notif-bell-btn"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            title="Notifications"
          >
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
            {unreadCount > 0 && (
              <span className="notif-badge-pill pulse" id="notif-badge-pill">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel (Exact Matching index.html) */}
          {isDropdownOpen && (
            <div
              id="notifDropdown"
              className="notif-dropdown-panel show"
              style={{ display: 'block' }}
            >
              <div className="notif-dropdown-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h4>Notifications</h4>
                  {unreadCount > 0 && (
                    <span className="notif-header-unread-badge">{unreadCount} new</span>
                  )}
                </div>
                {onMarkAllRead && (
                  <button className="btn-clear-notifs" onClick={onMarkAllRead}>
                    Mark all as read
                  </button>
                )}
              </div>

              <div id="notifDropdownList" className="notif-dropdown-list">
                {recentNotifications.length > 0 ? (
                  recentNotifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      className={`notif-item ${n.read_status ? '' : 'unread'}`}
                      onClick={() => {
                        setIsDropdownOpen(false);
                        if (n.related_note_id && onSelectNotificationNote) {
                          onSelectNotificationNote(n.related_note_id);
                        } else {
                          onOpenNotifications();
                        }
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="notif-item-icon">
                        {n.notification_type === 'reminder'
                          ? '🔔'
                          : n.notification_type === 'activity'
                            ? '📝'
                            : '⚙️'}
                      </div>
                      <div className="notif-item-content">
                        <h5>{n.title}</h5>
                        <p>{n.message}</p>
                        <span className="notif-item-time">{formatNoteDate(n.created_at)}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="notif-empty-state">No new notifications right now.</div>
                )}
              </div>

              <div className="notif-dropdown-footer">
                <button
                  className="btn-view-all-notifs"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    onOpenNotifications();
                  }}
                >
                  <span>View All Notifications</span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M5 12h14"></path>
                    <path d="M12 5l7 7-7 7"></path>
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile avatar */}
        <div className="user-profile-pill" onClick={onGoSettings} title="Manage Profile Settings">
          <div className="avatar-circle" id="topAvatarInitials">
            G
          </div>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
      </div>
    </header>
  );
};
