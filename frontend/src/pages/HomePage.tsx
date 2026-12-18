import React from 'react';
import type { Note, Category } from '../types/note';
import { NoteCard } from '../components/notes/NoteCard';

interface HomePageProps {
  notes: Note[];
  categories: Category[];
  onGoToAllNotes: () => void;
  onOpenDetail: (note: Note) => void;
  onToggleFavorite: (id: number) => void;
  onEdit: (note: Note) => void;
  onDelete: (id: number) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  notes,
  categories,
  onGoToAllNotes,
  onOpenDetail,
  onToggleFavorite,
  onEdit,
  onDelete,
}) => {
  const totalNotes = notes.length;
  const favNotes = notes.filter((n) => n.is_favorite).length;
  const recentNotes = notes.slice(0, 4);

  return (
    <div id="homeDashboardView" className="module-view">
      {/* Welcome Banner (Exact Matching index.html) */}
      <section className="hero-banner-card">
        <div className="hero-banner-left">
          <div className="notepad-illustration-box">
            <svg viewBox="0 0 100 100" fill="none">
              <rect x="22" y="24" width="56" height="68" rx="8" fill="#C7D2FE" />
              <rect
                x="18"
                y="16"
                width="56"
                height="70"
                rx="8"
                fill="#FFFFFF"
                stroke="#4F46E5"
                strokeWidth="2.5"
              />
              <rect x="26" y="10" width="6" height="12" rx="3" fill="#6366F1" />
              <rect x="42" y="10" width="6" height="12" rx="3" fill="#6366F1" />
              <rect x="58" y="10" width="6" height="12" rx="3" fill="#6366F1" />
              <line
                x1="28"
                y1="36"
                x2="64"
                y2="36"
                stroke="#E0E7FF"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line
                x1="28"
                y1="46"
                x2="58"
                y2="46"
                stroke="#E0E7FF"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line
                x1="28"
                y1="56"
                x2="62"
                y2="56"
                stroke="#E0E7FF"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <g transform="rotate(-30 65 55)">
                <rect x="62" y="30" width="10" height="42" rx="4" fill="#3B82F6" />
                <polygon points="62,72 72,72 67,82" fill="#1D4ED8" />
                <rect x="64" y="32" width="6" height="8" rx="2" fill="#93C5FD" />
              </g>
            </svg>
          </div>
          <div className="banner-title-text">
            <div className="banner-title-heading-row">
              <h1>Welcome to Notes Saver</h1>
              <div className="sparkle-burst" title="Notes Saver">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0L14 9L23 12L14 15L12 24L10 15L1 12L10 9L12 0Z" />
                </svg>
              </div>
            </div>
            <p>Organize your thoughts, one note at a time</p>
          </div>
        </div>
      </section>

      {/* 3 Summary Stat Cards */}
      <div className="stat-cards-row">
        <div className="stat-card">
          <div className="stat-icon-wrap purple">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
            </svg>
          </div>
          <div className="stat-info-wrap">
            <span className="stat-label">Total Notes</span>
            <span className="stat-number" id="stat-total-notes">
              {totalNotes}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrap pink">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
          <div className="stat-info-wrap">
            <span className="stat-label">Favorites</span>
            <span className="stat-number" id="stat-fav-notes">
              {favNotes}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrap green">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <div className="stat-info-wrap">
            <span className="stat-label">Recently Updated</span>
            <span className="stat-number" id="stat-recent-notes">
              {recentNotes.length}
            </span>
          </div>
        </div>
      </div>

      {/* Two-Column Dashboard Main Grid */}
      <div className="dashboard-main-grid">
        {/* Left Column: Recent Notes */}
        <div className="dashboard-left-col">
          <div className="dashboard-section-head">
            <h3>Recent Notes</h3>
            <a
              className="view-all-link"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onGoToAllNotes();
              }}
            >
              <span>View All</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
              >
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </a>
          </div>
          <div id="recentNotesContainer" className="notes-grid">
            {recentNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onOpenDetail={onOpenDetail}
                onToggleFavorite={onToggleFavorite}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>

        {/* Right Column: Category Overview */}
        <div className="category-overview-card">
          <h3>Category Overview</h3>
          <ul className="cat-overview-list" id="categoryOverviewList">
            {categories.map((cat) => (
              <li key={cat.id} className="cat-overview-item">
                <div className="cat-overview-left">
                  <span className="cat-overview-icon">{cat.icon || '📁'}</span>
                  <span className="cat-overview-name">{cat.name}</span>
                </div>
                <span className="cat-overview-count">{cat.note_count || 0}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
