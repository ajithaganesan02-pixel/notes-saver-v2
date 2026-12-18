import React, { useState } from 'react';
import type { Note } from '../../types/note';
import { formatNoteDate, formatReminderDisplay } from '../../utils/date';

interface NoteDetailViewProps {
  note: Note;
  previousTab: string;
  onBack: () => void;
  onToggleFavorite: (id: number) => void;
  onEdit: (note: Note) => void;
  onDelete: (id: number) => void;
}

export const NoteDetailView: React.FC<NoteDetailViewProps> = ({
  note,
  previousTab,
  onBack,
  onToggleFavorite,
  onEdit,
  onDelete,
}) => {
  const [copied, setCopied] = useState(false);

  const backLabel = previousTab === 'home' ? 'Back to Dashboard' : 'Back to All Notes';

  const handleCopy = () => {
    navigator.clipboard.writeText(note.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: note.title, text: note.content }).catch((err) => {
        console.warn('Share cancelled or not supported:', err);
      });
    } else {
      handleCopy();
    }
  };

  const colors: Record<string, string> = {
    purple: '#8b5cf6',
    amber: '#f59e0b',
    green: '#10b981',
    blue: '#3b82f6',
    pink: '#ec4899',
  };

  const accentColor = colors[note.color] || '#8b5cf6';

  return (
    <div id="noteDetailView" className="module-view">
      <div className="note-detail-top-nav">
        {/* Back Button with ZERO ARROW MARK as strictly required! */}
        <button className="btn-detail-back" onClick={onBack}>
          <span id="detailBackLabel">{backLabel}</span>
        </button>

        <div className="note-detail-top-actions">
          <button
            className={`action-icon-btn ${note.is_favorite ? 'btn-fav active' : ''}`}
            id="btnPageDetailFav"
            onClick={() => onToggleFavorite(note.id)}
            title="Favorite"
          >
            {note.is_favorite ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="#eab308"
                stroke="#ca8a04"
                strokeWidth="1.5"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
            )}
          </button>
          <button
            className="action-icon-btn"
            id="btnPageDetailShare"
            onClick={handleShare}
            title="Share Note"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="18" cy="5" r="3"></circle>
              <circle cx="6" cy="12" r="3"></circle>
              <circle cx="18" cy="19" r="3"></circle>
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
            </svg>
          </button>
          <button
            className="action-icon-btn btn-del"
            id="btnPageDetailDelete"
            onClick={() => onDelete(note.id)}
            title="Move to Trash"
          >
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
          </button>
        </div>
      </div>

      <div className="note-detail-full-card">
        <div className="note-detail-accent-bar" style={{ background: accentColor }}></div>
        <div className="note-detail-inner-body">
          <div className="note-detail-meta-row">
            <span className="note-cat-tag" id="pageDetailCategory">
              {note.category}
            </span>
            <span className="note-meta-date" id="pageDetailCreatedDate">
              Created: {formatNoteDate(note.created_at)}
            </span>
            <span className="note-meta-date" id="pageDetailUpdatedDate">
              Last modified: {formatNoteDate(note.updated_at)}
            </span>
            {note.reminder_at && (
              <div className="note-reminder-pill" id="pageDetailReminderPill">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                <span id="pageDetailReminderText">
                  Reminder: {formatReminderDisplay(note.reminder_at)}
                </span>
              </div>
            )}
          </div>

          <h1 className="note-detail-heading" id="pageDetailTitle">
            {note.title}
          </h1>

          <div className="note-description-container">
            <div className="note-description-label">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="8" y1="6" x2="21" y2="6"></line>
                <line x1="8" y1="12" x2="21" y2="12"></line>
                <line x1="8" y1="18" x2="21" y2="18"></line>
                <line x1="3" y1="6" x2="3.01" y2="6"></line>
                <line x1="3" y1="12" x2="3.01" y2="12"></line>
                <line x1="3" y1="18" x2="3.01" y2="18"></line>
              </svg>
              <span>Note Description / Full Content</span>
            </div>
            <div className="note-description-text" id="pageDetailContent">
              {note.content || 'No content provided.'}
            </div>
          </div>

          <div className="note-detail-bottom-actions">
            <button className="btn-secondary-action" onClick={handleCopy}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              <span>{copied ? 'Copied!' : 'Copy Description'}</span>
            </button>
            <button className="btn-primary-add" id="btnPageDetailEdit" onClick={() => onEdit(note)}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
              <span>Edit Note</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
