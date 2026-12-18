import React, { useState, useMemo } from 'react';
import type { NotificationItem, NotificationStats } from '../types/note';
import { parseDate, formatNoteDate } from '../utils/date';

interface NotificationsPageProps {
  notifications: NotificationItem[];
  stats: NotificationStats;
  onMarkRead: (id: number, read: boolean) => void;
  onMarkAllRead: () => void;
  onDelete: (id: number) => void;
  onClearAll: () => void;
  onOpenNote: (noteId: number) => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({
  notifications,
  stats,
  onMarkRead,
  onMarkAllRead,
  onDelete,
  onClearAll,
  onOpenNote,
}) => {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'reminder' | 'system'>('all');

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'unread') return !n.read_status;
      if (filter === 'read') return n.read_status;
      if (filter === 'reminder') return n.notification_type === 'reminder';
      if (filter === 'system') return n.notification_type === 'system';
      return true;
    });
  }, [notifications, filter]);

  // Group notifications by date: Today, Yesterday, This Week, Earlier
  const groupedNotifications = useMemo(() => {
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterdayMidnight = todayMidnight - 24 * 60 * 60 * 1000;
    const weekMidnight = todayMidnight - 7 * 24 * 60 * 60 * 1000;

    const groups: Record<string, NotificationItem[]> = {
      Today: [],
      Yesterday: [],
      'This Week': [],
      Earlier: [],
    };

    filteredNotifications.forEach((n) => {
      const d = parseDate(n.created_at);
      const time = d ? d.getTime() : 0;
      if (!time || isNaN(time)) {
        groups.Earlier.push(n);
      } else if (time >= todayMidnight) {
        groups.Today.push(n);
      } else if (time >= yesterdayMidnight) {
        groups.Yesterday.push(n);
      } else if (time >= weekMidnight) {
        groups['This Week'].push(n);
      } else {
        groups.Earlier.push(n);
      }
    });

    return groups;
  }, [filteredNotifications]);

  const formatNotifTime = (created_at: string) => {
    return formatNoteDate(created_at);
  };

  const getNotifIcon = (type: string) => {
    if (type === 'reminder') {
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
      );
    }
    if (type === 'activity') {
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
        </svg>
      );
    }
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
      </svg>
    );
  };

  return (
    <div id="notificationsView" className="module-view">
      <div className="notif-view-wrap">
        {/* Page Header */}
        <div className="notif-view-header">
          <div className="notif-header-text">
            <h2>Notifications</h2>
          </div>
          <div className="notif-header-actions">
            <button
              className="btn-notif-head-action primary"
              onClick={onMarkAllRead}
              title="Mark all notifications as read"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>Mark all as read</span>
            </button>
            <button
              className="btn-notif-head-action danger"
              onClick={() => {
                if (window.confirm('Are you sure you want to clear all notifications?')) {
                  onClearAll();
                }
              }}
              title="Clear all notifications"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
              <span>Clear All</span>
            </button>
          </div>
        </div>

        {/* 3 Summary Stat Cards */}
        <div className="notif-stats-grid">
          <div className="notif-stat-card">
            <div className="notif-stat-icon total">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              </svg>
            </div>
            <div className="notif-stat-info">
              <h3 id="stat-notif-total">{stats.total}</h3>
              <span>Total Notifications</span>
            </div>
          </div>

          <div className="notif-stat-card">
            <div className="notif-stat-icon unread">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 14 14"></polyline>
              </svg>
            </div>
            <div className="notif-stat-info">
              <h3 id="stat-notif-unread">{stats.unread}</h3>
              <span>Unread Notifications</span>
            </div>
          </div>

          <div className="notif-stat-card">
            <div className="notif-stat-icon read">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </div>
            <div className="notif-stat-info">
              <h3 id="stat-notif-read">{stats.read}</h3>
              <span>Read Notifications</span>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="notif-filters-bar">
          <button
            className={`notif-filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            <span>All</span>
          </button>
          <button
            className={`notif-filter-tab ${filter === 'unread' ? 'active' : ''}`}
            onClick={() => setFilter('unread')}
          >
            <span>Unread</span>
          </button>
          <button
            className={`notif-filter-tab ${filter === 'read' ? 'active' : ''}`}
            onClick={() => setFilter('read')}
          >
            <span>Read</span>
          </button>
          <button
            className={`notif-filter-tab ${filter === 'reminder' ? 'active' : ''}`}
            onClick={() => setFilter('reminder')}
          >
            <span>Reminders</span>
          </button>
          <button
            className={`notif-filter-tab ${filter === 'system' ? 'active' : ''}`}
            onClick={() => setFilter('system')}
          >
            <span>System</span>
          </button>
        </div>

        {/* Dynamic List Grouped by Date */}
        {filteredNotifications.length > 0 ? (
          <div id="notifModuleList">
            {Object.entries(groupedNotifications).map(([groupName, items]) => {
              if (items.length === 0) return null;
              return (
                <div key={groupName}>
                  <div className="notif-date-group-title">
                    {groupName} ({items.length})
                  </div>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className={`notif-card-item ${item.read_status ? '' : 'unread'}`}
                      id={`notif-card-${item.id}`}
                    >
                      <div className={`notif-card-icon ${item.notification_type || 'system'}`}>
                        {getNotifIcon(item.notification_type)}
                      </div>
                      <div className="notif-card-body">
                        <div className="notif-card-top-row">
                          <div className="notif-card-title-wrap">
                            <h4 className="notif-card-title">{item.title}</h4>
                            {item.related_note_title && (
                              <span className="notif-related-tag">
                                Note: {item.related_note_title}
                              </span>
                            )}
                            {!item.read_status && (
                              <span className="notif-unread-dot" title="Unread"></span>
                            )}
                          </div>
                        </div>
                        <p className="notif-card-message">{item.message}</p>
                        <div className="notif-card-bottom-row">
                          <span className="notif-card-time">
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <circle cx="12" cy="12" r="10"></circle>
                              <polyline points="12 6 12 12 16 14"></polyline>
                            </svg>
                            <span>{formatNotifTime(item.created_at)}</span>
                          </span>

                          <div
                            className="notif-card-actions"
                            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                          >
                            {item.related_note_id && (
                              <button
                                className="btn-card-action view-note"
                                onClick={() => {
                                  onMarkRead(item.id, true);
                                  onOpenNote(item.related_note_id!);
                                }}
                                title="Open Related Note"
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '4px 10px',
                                  background: '#e0e7ff',
                                  color: '#4338ca',
                                  borderRadius: '6px',
                                  fontSize: '0.78rem',
                                  fontWeight: 700,
                                  border: 'none',
                                  cursor: 'pointer',
                                }}
                              >
                                <span>Open Note</span>
                                <svg
                                  width="12"
                                  height="12"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.2"
                                >
                                  <path d="M5 12h14"></path>
                                  <path d="M12 5l7 7-7 7"></path>
                                </svg>
                              </button>
                            )}

                            <button
                              className="btn-card-action"
                              onClick={() => onMarkRead(item.id, !item.read_status)}
                              title={item.read_status ? 'Mark as Unread' : 'Mark as Read'}
                              style={{
                                padding: '4px 10px',
                                background: 'var(--bg-page)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '6px',
                                fontSize: '0.78rem',
                                fontWeight: 600,
                                color: 'var(--text-main)',
                                cursor: 'pointer',
                              }}
                            >
                              <span>{item.read_status ? 'Mark Unread' : 'Mark Read'}</span>
                            </button>

                            <button
                              className="btn-card-action delete-btn"
                              onClick={() => onDelete(item.id)}
                              title="Delete Notification"
                              style={{
                                padding: '4px 8px',
                                background: 'transparent',
                                border: 'none',
                                color: '#ef4444',
                                cursor: 'pointer',
                              }}
                            >
                              <svg
                                width="13"
                                height="13"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State Box matching Image 1 exactly! */
          <div id="notifEmptyBox" className="notif-empty-box" style={{ display: 'block' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            <h3>You're all caught up!</h3>
            <p>New reminders, note activities, and system updates will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};
