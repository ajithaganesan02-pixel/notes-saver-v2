import React, { useState, useEffect } from 'react';
import type { Note, Category, NoteColor } from '../../types/note';
import { encryptNoteContent } from '../../lib/crypto';
import { getLocalDateTimeParts } from '../../utils/date';
import { requestPushPermission, getPushPermission } from '../../lib/pushNotifications';

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (noteData: Partial<Note>) => void;
  categories: Category[];
  editingNote?: Note | null;
}

export const NoteModal: React.FC<NoteModalProps> = ({
  isOpen,
  onClose,
  onSave,
  categories,
  editingNote,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [color, setColor] = useState<NoteColor>('purple');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderDate, setReminderDate] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [reminderError, setReminderError] = useState('');
  const [pushPerm, setPushPerm] = useState(getPushPermission());
  const [isEncrypted, setIsEncrypted] = useState(false);
  const [passphrase, setPassphrase] = useState('');

  useEffect(() => {
    if (editingNote) {
      setTitle(editingNote.title);
      setContent(editingNote.content);
      setCategory(editingNote.category || 'General');
      setColor(editingNote.color || 'purple');
      setIsEncrypted(editingNote.is_encrypted || false);
      setReminderError('');
      if (editingNote.reminder_at) {
        setReminderEnabled(true);
        const parts = getLocalDateTimeParts(editingNote.reminder_at);
        setReminderDate(parts.date);
        setReminderTime(parts.time);
      } else {
        setReminderEnabled(false);
        setReminderDate('');
        setReminderTime('');
      }
    } else {
      setTitle('');
      setContent('');
      setCategory(categories[0]?.name || 'General');
      setColor('purple');
      setReminderEnabled(false);
      setReminderDate('');
      setReminderTime('');
      setReminderError('');
      setIsEncrypted(false);
      setPassphrase('');
    }
  }, [editingNote, isOpen, categories]);

  const handleToggleReminder = async (checked: boolean) => {
    setReminderEnabled(checked);
    setReminderError('');
    if (checked) {
      if (!reminderDate) {
        const parts = getLocalDateTimeParts();
        setReminderDate(parts.date);
      }
      if (!reminderTime) {
        const future = new Date(Date.now() + 5 * 60000);
        setReminderTime(getLocalDateTimeParts(future.toISOString()).time);
      }
      const perm = await requestPushPermission();
      setPushPerm(perm);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let finalContent = content;
    let encryptedPayload: string | undefined = undefined;

    if (isEncrypted && passphrase.trim()) {
      encryptedPayload = await encryptNoteContent(content, passphrase);
      finalContent = '[Encrypted Note: Enter passphrase in details to unlock]';
    }

    let reminderIso: string | null = null;
    if (reminderEnabled) {
      if (!reminderDate || !reminderTime) {
        setReminderError('Please select both reminder date and time.');
        return;
      }
      const targetDt = new Date(`${reminderDate}T${reminderTime}`);
      if (isNaN(targetDt.getTime())) {
        setReminderError('Invalid date or time format.');
        return;
      }
      reminderIso = targetDt.toISOString();
    }

    onSave({
      title: title.trim(),
      content: finalContent,
      category,
      color,
      reminder_at: reminderIso,
      is_encrypted: isEncrypted,
      encrypted_data: encryptedPayload,
    });

    onClose();
  };

  const colorList: { id: NoteColor; bg: string }[] = [
    { id: 'purple', bg: '#8b5cf6' },
    { id: 'amber', bg: '#f59e0b' },
    { id: 'green', bg: '#10b981' },
    { id: 'blue', bg: '#3b82f6' },
    { id: 'pink', bg: '#ec4899' },
  ];

  return (
    <div
      id="noteModal"
      className="modal-overlay active"
      onClick={(e) => {
        if ((e.target as HTMLElement).id === 'noteModal') onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-drag-handle"></div>
        <div className="modal-header-row">
          <h2 id="modalTitle">{editingNote ? 'Edit Note' : 'Add New Note'}</h2>
          <button className="modal-close-btn" onClick={onClose}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <form id="noteForm" onSubmit={handleSubmit}>
          {/* Note Title */}
          <div className="form-group-item">
            <label htmlFor="noteTitle">Note Title *</label>
            <input
              type="text"
              id="noteTitle"
              className="form-input-control"
              required
              placeholder="e.g. Project Ideas, Study Plan..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          {/* Content */}
          <div className="form-group-item">
            <label htmlFor="noteContent">Content *</label>
            <textarea
              id="noteContent"
              className="form-textarea-control"
              required
              placeholder="Write your thoughts, tasks, or code notes here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={5}
            ></textarea>
          </div>

          {/* Category & Color Accent Row */}
          <div className="form-inline-selectors">
            <div>
              <label
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: 'var(--text-main)',
                  display: 'block',
                  marginBottom: '8px',
                }}
              >
                Category
              </label>
              <select
                id="noteCategory"
                className="form-select-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
                {!categories.some((c) => c.name === 'General') && (
                  <option value="General">General</option>
                )}
              </select>
            </div>

            <div>
              <label
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: 'var(--text-main)',
                  display: 'block',
                  marginBottom: '8px',
                }}
              >
                Color Accent
              </label>
              <div className="color-palette-options">
                {colorList.map((c) => (
                  <div
                    key={c.id}
                    className={`color-dot-radio ${color === c.id ? 'selected' : ''}`}
                    data-color={c.id}
                    style={{ background: c.bg }}
                    onClick={() => setColor(c.id)}
                  >
                    {color === c.id ? '✓' : ''}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Set Reminder Section */}
          <div className="reminder-section-card">
            <div className="reminder-section-header">
              <div className="reminder-header-left">
                <svg
                  className="bell-reminder-icon"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                <span className="reminder-header-title">Set Reminder</span>
              </div>
              <span className="badge-new-feature">New feature</span>
            </div>

            <div className="reminder-toggle-row">
              <span className="reminder-toggle-label">Remind me about this note</span>
              <div className="reminder-switch-wrap">
                <label className="reminder-switch" title="Toggle Reminder ON / OFF">
                  <input
                    type="checkbox"
                    id="reminderToggle"
                    checked={reminderEnabled}
                    onChange={(e) => handleToggleReminder(e.target.checked)}
                  />
                  <span className="reminder-slider"></span>
                </label>
              </div>
            </div>

            {reminderEnabled && (
              <div
                id="reminderFieldsContainer"
                className="reminder-fields-container"
                style={{ display: 'block' }}
              >
                <div className="form-group-item" style={{ marginBottom: '14px' }}>
                  <label htmlFor="reminderDate">Reminder Date *</label>
                  <div className="reminder-input-wrap">
                    <svg
                      width="16"
                      height="16"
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
                    <input
                      type="date"
                      id="reminderDate"
                      className="reminder-input-control"
                      value={reminderDate}
                      onChange={(e) => {
                        setReminderDate(e.target.value);
                        setReminderError('');
                      }}
                    />
                  </div>
                </div>

                <div className="form-group-item" style={{ marginBottom: '4px' }}>
                  <label htmlFor="reminderTime">Reminder Time * (Current / Local Time)</label>
                  <div className="reminder-input-wrap">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    <input
                      type="time"
                      id="reminderTime"
                      className="reminder-input-control"
                      value={reminderTime}
                      onChange={(e) => {
                        setReminderTime(e.target.value);
                        setReminderError('');
                      }}
                    />
                  </div>
                </div>

                {reminderError && (
                  <div
                    id="reminderValidationMsg"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: '#ef4444',
                      fontSize: '0.8rem',
                      marginTop: '10px',
                    }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="12" y1="8" x2="12" y2="12"></line>
                      <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <span>{reminderError}</span>
                  </div>
                )}

                {/* Push Notification Permission Indicator */}
                <div
                  style={{
                    marginTop: '12px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    background: 'var(--bg-page)',
                    fontSize: '0.78rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>
                    🔔 Push Notifications:{' '}
                    <strong style={{ color: pushPerm === 'granted' ? '#10b981' : '#f59e0b' }}>
                      {pushPerm === 'granted' ? 'Active' : 'Not Allowed'}
                    </strong>
                  </span>
                  {pushPerm !== 'granted' && (
                    <button
                      type="button"
                      onClick={async () => {
                        const perm = await requestPushPermission();
                        setPushPerm(perm);
                      }}
                      style={{
                        border: 'none',
                        background: 'var(--brand-primary)',
                        color: '#fff',
                        borderRadius: '6px',
                        padding: '3px 8px',
                        fontSize: '0.72rem',
                        cursor: 'pointer',
                        fontWeight: 700,
                      }}
                    >
                      Enable Push
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* E2EE Option */}
          <div
            style={{
              marginTop: '14px',
              marginBottom: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <label
              style={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--text-muted)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={isEncrypted}
                onChange={(e) => setIsEncrypted(e.target.checked)}
              />
              🔒 End-to-End Encrypt Note (AES-GCM 256)
            </label>
          </div>
          {isEncrypted && (
            <div className="form-group-item" style={{ marginBottom: '18px' }}>
              <label>Passphrase for Encryption *</label>
              <input
                type="password"
                className="form-input-control"
                placeholder="Enter a secret passphrase"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
              />
            </div>
          )}

          {/* Modal Actions Row */}
          <div className="modal-actions-row">
            <button type="button" className="btn-modal-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-modal-save" id="btn-save-note">
              {editingNote ? 'Save Changes' : 'Save Note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
