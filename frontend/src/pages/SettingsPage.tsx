import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { usePWA } from '../context/PWAContext';
import type { Note, ViewMode } from '../types/note';

interface SettingsPageProps {
  notes: Note[];
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onImportNotes: (imported: Partial<Note>[]) => void;
  onClearAllData: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  notes,
  viewMode,
  onViewModeChange,
  onImportNotes,
  onClearAllData,
}) => {
  const [activeTab, setActiveTab] = useState<string>('profile');
  const { theme, toggleTheme } = useTheme();
  const { isOnline, isInstalled, promptInstall, pendingSyncCount, triggerSync } = usePWA();
  const [isManualSyncing, setIsManualSyncing] = useState<boolean>(false);
  const [fullName, setFullName] = useState('Gavi Engineer');
  const [username, setUsername] = useState('gavi_engineer');
  const [email, setEmail] = useState('engineer@gavitech.com');
  const [autoSave, setAutoSave] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(true);

  const handleExport = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(notes, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute(
      'download',
      `notes_saver_backup_${new Date().toISOString().slice(0, 10)}.json`
    );
    dlAnchor.click();
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          onImportNotes(parsed);
          alert(`Successfully imported ${parsed.length} notes!`);
        }
      } catch {
        alert('Invalid JSON file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div id="settingsView" className="module-view">
      <div className="settings-container">
        {/* Settings Left Navigation */}
        <ul className="settings-nav-list">
          <li>
            <button
              className={`settings-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              Profile
            </button>
          </li>
          <li>
            <button
              className={`settings-nav-btn ${activeTab === 'appearance' ? 'active' : ''}`}
              onClick={() => setActiveTab('appearance')}
            >
              Appearance
            </button>
          </li>
          <li>
            <button
              className={`settings-nav-btn ${activeTab === 'preferences' ? 'active' : ''}`}
              onClick={() => setActiveTab('preferences')}
            >
              Notes Preferences
            </button>
          </li>
          <li>
            <button
              className={`settings-nav-btn ${activeTab === 'storage' ? 'active' : ''}`}
              onClick={() => setActiveTab('storage')}
            >
              Data & Storage
            </button>
          </li>
          <li>
            <button
              className={`settings-nav-btn ${activeTab === 'danger' ? 'active' : ''}`}
              onClick={() => setActiveTab('danger')}
              style={{ color: '#ef4444' }}
            >
              Danger Zone
            </button>
          </li>
        </ul>

        {/* Settings Right Content Pane */}
        <div className="settings-content-pane">
          {/* Profile Pane */}
          {activeTab === 'profile' && (
            <div id="pane-profile" className="settings-pane">
              <div className="settings-section-head">
                <h3>Profile Settings</h3>
              </div>
              <div
                className="settings-form-row"
                style={{ display: 'flex', alignItems: 'center', gap: '18px', marginBottom: '22px' }}
              >
                <div
                  className="avatar-circle"
                  style={{ width: '58px', height: '58px', fontSize: '1.4rem' }}
                >
                  G
                </div>
                <div>
                  <label
                    style={{
                      marginBottom: '4px',
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                    }}
                  >
                    Profile Avatar Accent
                  </label>
                  <div className="color-palette-options" style={{ gap: '8px' }}>
                    <div
                      className="color-dot-radio selected"
                      style={{ background: '#1e3a8a', width: '26px', height: '26px' }}
                    >
                      ✓
                    </div>
                    <div
                      className="color-dot-radio"
                      style={{ background: '#7c3aed', width: '26px', height: '26px' }}
                    ></div>
                    <div
                      className="color-dot-radio"
                      style={{ background: '#059669', width: '26px', height: '26px' }}
                    ></div>
                    <div
                      className="color-dot-radio"
                      style={{ background: '#ea580c', width: '26px', height: '26px' }}
                    ></div>
                  </div>
                </div>
              </div>
              <div className="settings-form-row">
                <label>Full Name *</label>
                <input
                  type="text"
                  className="form-input-control"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className="settings-form-row">
                <label>Username *</label>
                <input
                  type="text"
                  className="form-input-control"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="settings-form-row">
                <label>Email Address *</label>
                <input
                  type="email"
                  className="form-input-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
                <button
                  className="btn-primary-action"
                  onClick={() => alert('Profile settings saved!')}
                >
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {/* Appearance Pane */}
          {activeTab === 'appearance' && (
            <div id="pane-appearance" className="settings-pane">
              <div className="settings-section-head">
                <h3>Appearance Settings</h3>
              </div>
              <div className="settings-option-card">
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Theme Mode</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Switch between Light Mode and Pure Black Dark Mode
                  </p>
                </div>
                <select
                  className="form-select-control"
                  style={{ minWidth: '180px', width: 'auto' }}
                  value={theme}
                  onChange={(e) => {
                    if (e.target.value !== theme) toggleTheme();
                  }}
                >
                  <option value="light">Light Mode</option>
                  <option value="dark">Dark Mode</option>
                </select>
              </div>
              <div className="settings-option-card">
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Default Notes View</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Preferred layout when viewing all notes
                  </p>
                </div>
                <select
                  className="form-select-control"
                  style={{ minWidth: '180px', width: 'auto' }}
                  value={viewMode}
                  onChange={(e) => onViewModeChange(e.target.value as ViewMode)}
                >
                  <option value="grid">Grid View</option>
                  <option value="list">List View</option>
                </select>
              </div>
            </div>
          )}

          {/* Preferences Pane */}
          {activeTab === 'preferences' && (
            <div id="pane-preferences" className="settings-pane">
              <div className="settings-section-head">
                <h3>Notes Preferences</h3>
              </div>
              <div className="settings-option-card">
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Auto Save Notes</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Automatically sync changes to local storage
                  </p>
                </div>
                <label className="reminder-switch">
                  <input
                    type="checkbox"
                    checked={autoSave}
                    onChange={(e) => setAutoSave(e.target.checked)}
                  />
                  <span className="reminder-slider"></span>
                </label>
              </div>
              <div className="settings-option-card">
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>
                    Confirm Before Deleting Notes
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Ask for confirmation before moving notes to trash
                  </p>
                </div>
                <label className="reminder-switch">
                  <input
                    type="checkbox"
                    checked={confirmDelete}
                    onChange={(e) => setConfirmDelete(e.target.checked)}
                  />
                  <span className="reminder-slider"></span>
                </label>
              </div>
            </div>
          )}

          {/* Data & Storage Pane */}
          {activeTab === 'storage' && (
            <div id="pane-storage" className="settings-pane">
              <div className="settings-section-head">
                <h3>Data & Storage</h3>
              </div>

              {/* PWA App Installation Status Card */}
              <div
                className="settings-option-card"
                style={{
                  borderColor: 'var(--brand-primary)',
                  background: 'rgba(99, 102, 241, 0.05)',
                }}
              >
                <div>
                  <h4
                    style={{
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span>Progressive Web App (PWA)</span>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        background: isInstalled ? '#10b981' : '#6366f1',
                        color: '#fff',
                        fontWeight: 700,
                      }}
                    >
                      {isInstalled ? 'Installed (Standalone)' : 'Ready for Install'}
                    </span>
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Install Notes Saver as a standalone desktop or mobile application with taskbar &
                    home screen icons.
                  </p>
                </div>
                {!isInstalled && (
                  <button
                    className="btn-primary-action"
                    onClick={promptInstall}
                    style={{ whiteSpace: 'nowrap' }}
                  >
                    Install App Now
                  </button>
                )}
              </div>

              {/* Offline Engine & Sync Status Card */}
              <div className="settings-option-card">
                <div>
                  <h4
                    style={{
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span>Offline-First Storage Engine</span>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        background: isOnline
                          ? 'rgba(16, 185, 129, 0.15)'
                          : 'rgba(245, 158, 11, 0.15)',
                        color: isOnline ? '#10b981' : '#f59e0b',
                        fontWeight: 700,
                        border: `1px solid ${isOnline ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`,
                      }}
                    >
                      {isOnline ? 'Online (Connected)' : 'Offline (Local Dexie.js)'}
                    </span>
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    IndexedDB stores notes, categories, and notifications directly on this device.
                    Pending sync: {pendingSyncCount} item(s).
                  </p>
                </div>
                <button
                  className="btn-modal-cancel"
                  disabled={isManualSyncing || !isOnline}
                  onClick={async () => {
                    setIsManualSyncing(true);
                    const res = await triggerSync();
                    alert(`Sync complete: ${res.synced} items synced.`);
                    setIsManualSyncing(false);
                  }}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  {isManualSyncing ? 'Syncing...' : 'Sync Now'}
                </button>
              </div>

              <div className="settings-option-card">
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Export Notes (JSON)</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Backup all your notes to a downloadable JSON file
                  </p>
                </div>
                <button className="btn-primary-action" onClick={handleExport}>
                  Export JSON
                </button>
              </div>
              <div className="settings-option-card">
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Import Notes (JSON)</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Restore notes from a previously exported backup file
                  </p>
                </div>
                <label
                  className="btn-primary-action"
                  style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                >
                  <span>Import JSON</span>
                  <input
                    type="file"
                    accept=".json"
                    style={{ display: 'none' }}
                    onChange={handleFileImport}
                  />
                </label>
              </div>
              <div className="settings-option-card">
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>
                    Export Notes (Printable PDF)
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Open print dialog to save notes as PDF document
                  </p>
                </div>
                <button className="btn-modal-cancel" onClick={() => window.print()}>
                  Print / Save PDF
                </button>
              </div>
            </div>
          )}

          {/* Danger Zone Pane */}
          {activeTab === 'danger' && (
            <div id="pane-danger" className="settings-pane">
              <div className="settings-section-head">
                <h3 style={{ color: '#ef4444' }}>Danger Zone</h3>
              </div>
              <div className="settings-option-card" style={{ borderColor: '#fca5a5' }}>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ef4444' }}>
                    Delete All Notes
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Permanently clear all notes and categories from storage
                  </p>
                </div>
                <button
                  className="btn-danger-action"
                  onClick={() => {
                    if (
                      window.confirm(
                        'Are you sure you want to delete ALL notes? This action cannot be undone.'
                      )
                    ) {
                      onClearAllData();
                    }
                  }}
                >
                  Delete All Notes
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
