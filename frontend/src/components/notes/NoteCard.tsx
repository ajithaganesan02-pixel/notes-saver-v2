import React from 'react';
import type { Note } from '../../types/note';
import { formatNoteDate, formatReminderDisplay } from '../../utils/date';

interface NoteCardProps {
  note: Note;
  isTrashMode?: boolean;
  onOpenDetail: (note: Note) => void;
  onToggleFavorite?: (id: number) => void;
  onEdit?: (note: Note) => void;
  onDelete?: (id: number) => void;
  onRestore?: (id: number) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  isTrashMode = false,
  onOpenDetail,
  onToggleFavorite,
  onEdit,
  onDelete,
  onRestore,
}) => {
  const isFav = note.is_favorite;
  const dateStr = formatNoteDate(note.updated_at || note.created_at);

  return (
    <div
      className="note-card"
      id={`note-card-${note.id}`}
      data-color={note.color || 'purple'}
      onClick={() => onOpenDetail(note)}
    >
      <div className="note-card-header">
        <h3 className="note-title-heading" title="Click to view description">
          {note.title}
        </h3>
        {note.category && <span className="note-cat-tag">{note.category}</span>}
      </div>

      {note.reminder_at && (
        <div
          className="note-reminder-pill"
          title={`Scheduled for ${formatReminderDisplay(note.reminder_at)}`}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
          <span>{formatReminderDisplay(note.reminder_at)}</span>
        </div>
      )}

      <div
        className="note-card-view-hint"
        onClick={(e) => {
          e.stopPropagation();
          onOpenDetail(note);
        }}
        title="Click to view full description and details"
      >
        <span>View Description</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
        >
          <line x1="5" y1="12" x2="19" y2="12"></line>
          <polyline points="12 5 19 12 12 19"></polyline>
        </svg>
      </div>

      <div className="note-footer-row">
        <div className="note-date-wrap">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span>{dateStr}</span>
        </div>

        <div className="note-actions-wrap" onClick={(e) => e.stopPropagation()}>
          {isTrashMode ? (
            <>
              <button
                className="action-icon-btn"
                onClick={() => onRestore?.(note.id)}
                title="Restore Note"
                style={{ color: '#059669' }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polyline points="1 4 1 10 7 10"></polyline>
                  <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
                </svg>
              </button>
              <button
                className="action-icon-btn btn-del"
                onClick={() => onDelete?.(note.id)}
                title="Delete Permanently"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </>
          ) : (
            <>
              <button
                className={`action-icon-btn btn-fav ${isFav ? 'active' : ''}`}
                onClick={() => onToggleFavorite?.(note.id)}
                title={isFav ? 'Remove Favorite' : 'Mark as Favorite'}
              >
                {isFav ? (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="#eab308"
                    stroke="#ca8a04"
                    strokeWidth="1.5"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                  </svg>
                ) : (
                  <svg
                    width="16"
                    height="16"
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
                className="action-icon-btn btn-edit"
                onClick={() => onEdit?.(note)}
                title="Edit Note"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button
                className="action-icon-btn btn-del"
                onClick={() => onDelete?.(note.id)}
                title="Move to Trash"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
