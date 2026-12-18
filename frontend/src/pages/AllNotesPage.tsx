import React from 'react';
import type { Note, Category, ViewMode } from '../types/note';
import { CategoryPills } from '../components/notes/CategoryPills';
import { NoteGrid } from '../components/notes/NoteGrid';

interface AllNotesPageProps {
  notes: Note[];
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  onOpenCreateModal: () => void;
  onOpenDetail: (note: Note) => void;
  onToggleFavorite?: (id: number) => void;
  onEdit?: (note: Note) => void;
  onDelete: (id: number) => void;
  onRestore?: (id: number) => void;
  onReorder: (newNotes: Note[]) => void;
  pageTitle?: string;
  isTrashMode?: boolean;
  onClearTrash?: () => void;
}

export const AllNotesPage: React.FC<AllNotesPageProps> = ({
  notes,
  categories,
  selectedCategory,
  onSelectCategory,
  viewMode,
  onViewModeChange,
  sortBy,
  onSortChange,
  onOpenCreateModal,
  onOpenDetail,
  onToggleFavorite,
  onEdit,
  onDelete,
  onRestore,
  onReorder,
  pageTitle = 'All Notes',
  isTrashMode = false,
  onClearTrash,
}) => {
  return (
    <div id="allNotesView" className="module-view">
      {/* Full Management Header */}
      <div className="all-notes-head-row">
        <div className="all-notes-title-wrap">
          <h2 id="allNotesTitle">{pageTitle}</h2>
          <p id="allNotesSubtitle" style={{ display: 'none' }}></p>
        </div>

        <div className="all-notes-actions-bar">
          {/* Sort Dropdown */}
          <select
            id="sortSelect"
            className="sort-select-control"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="latest">Sort: Latest</option>
            <option value="oldest">Sort: Oldest</option>
            <option value="az">Sort: A-Z</option>
          </select>

          {/* Grid / List View Toggle Group */}
          <div className="view-mode-toggle-group">
            <button
              className={`btn-view-toggle ${viewMode === 'grid' ? 'active' : ''}`}
              id="btn-view-grid"
              onClick={() => onViewModeChange('grid')}
              title="Grid View"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
            </button>
            <button
              className={`btn-view-toggle ${viewMode === 'list' ? 'active' : ''}`}
              id="btn-view-list"
              onClick={() => onViewModeChange('list')}
              title="List View"
            >
              <svg
                width="18"
                height="18"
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
            </button>
          </div>

          {/* + Add Note Button OR Empty Trash Button */}
          {isTrashMode ? (
            notes.length > 0 &&
            onClearTrash && (
              <button
                className="btn-add-note-action"
                style={{ background: '#dc2626', borderColor: '#b91c1c' }}
                onClick={onClearTrash}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
                <span>Empty Trash</span>
              </button>
            )
          ) : (
            <button
              className="btn-add-note-action"
              id="btnAddNoteHeader"
              onClick={onOpenCreateModal}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
              >
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              <span>Add Note</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills (Hidden in Trash) */}
      {!isTrashMode && (
        <CategoryPills
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={onSelectCategory}
        />
      )}

      {/* Notes Grid / List */}
      <NoteGrid
        notes={notes}
        viewMode={viewMode}
        isTrashMode={isTrashMode}
        onReorder={onReorder}
        onOpenDetail={onOpenDetail}
        onToggleFavorite={onToggleFavorite}
        onEdit={onEdit}
        onDelete={onDelete}
        onRestore={onRestore}
        onOpenCreateModal={onOpenCreateModal}
      />
    </div>
  );
};
