import React from 'react';
import type { Note, ViewMode } from '../types/note';
import { NoteGrid } from '../components/notes/NoteGrid';

interface FavoritesPageProps {
  notes: Note[];
  viewMode: ViewMode;
  onOpenDetail: (note: Note) => void;
  onToggleFavorite: (id: number) => void;
  onEdit: (note: Note) => void;
  onDelete: (id: number) => void;
  onReorder: (newNotes: Note[]) => void;
}

export const FavoritesPage: React.FC<FavoritesPageProps> = ({
  notes,
  viewMode,
  onOpenDetail,
  onToggleFavorite,
  onEdit,
  onDelete,
  onReorder,
}) => {
  const favorites = notes.filter((n) => n.is_favorite);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl md:text-2xl font-extrabold text-[var(--text-main)]">Favorites</h2>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">Your pinned favorite notes</p>
      </div>

      {favorites.length === 0 ? (
        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-12 text-center space-y-3">
          <span className="text-4xl">⭐</span>
          <h4 className="text-base font-bold text-[var(--text-main)]">No favorites yet</h4>
          <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto">
            Click the star icon on any note card to pin it here for quick access.
          </p>
        </div>
      ) : (
        <NoteGrid
          notes={favorites}
          viewMode={viewMode}
          onReorder={onReorder}
          onOpenDetail={onOpenDetail}
          onToggleFavorite={onToggleFavorite}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}
    </div>
  );
};
