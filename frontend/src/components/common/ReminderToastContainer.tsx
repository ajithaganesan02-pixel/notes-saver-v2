import React from 'react';

export interface ToastItem {
  id: string;
  noteId?: number;
  title: string;
  message: string;
}

interface ReminderToastContainerProps {
  toasts: ToastItem[];
  onOpenNote: (noteId: number) => void;
  onDismiss: (id: string) => void;
}

export const ReminderToastContainer: React.FC<ReminderToastContainerProps> = ({
  toasts,
  onOpenNote,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div id="toastContainer" className="toast-reminder-container">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast-reminder-card">
          <div className="toast-icon-wrap">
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
          </div>
          <div className="toast-text-wrap">
            <h5>{toast.title}</h5>
            <p style={{ margin: '4px 0 8px 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {toast.message}
            </p>
            <div className="toast-actions-wrap" style={{ display: 'flex', gap: '8px' }}>
              {toast.noteId && (
                <button
                  className="btn-toast-open"
                  onClick={() => {
                    onOpenNote(toast.noteId!);
                    onDismiss(toast.id);
                  }}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: 'none',
                    background: 'var(--brand-primary)',
                    color: '#ffffff',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Open Note
                </button>
              )}
              <button
                className="btn-toast-dismiss"
                onClick={() => onDismiss(toast.id)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-color)',
                  background: 'transparent',
                  color: 'var(--text-main)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
