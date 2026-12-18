import React from 'react';
import { RotateCcw, Trash2, AlertTriangle } from 'lucide-react';
import type { Note } from '../types/note';

interface TrashPageProps {
  trashNotes: Note[];
  onRestore: (id: number) => void;
  onPurgeSingle: (id: number) => void;
  onClearAll: () => void;
}

export const TrashPage: React.FC<TrashPageProps> = ({
  trashNotes,
  onRestore,
  onPurgeSingle,
  onClearAll,
}) => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-[var(--text-main)]">Trash</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Deleted notes can be restored or purged permanently.
          </p>
        </div>

        {trashNotes.length > 0 && (
          <button
            onClick={onClearAll}
            className="inline-flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Empty Trash</span>
          </button>
        )}
      </div>

      {trashNotes.length === 0 ? (
        <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-12 text-center space-y-3">
          <span className="text-4xl">🗑️</span>
          <h4 className="text-base font-bold text-[var(--text-main)]">Trash is empty</h4>
          <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto">
            Deleted notes will appear here. You can safely restore them anytime.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trashNotes.map((note) => (
            <div
              key={note.id}
              className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-4 flex flex-col justify-between space-y-4 opacity-80 hover:opacity-100 transition-opacity"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h4 className="text-sm font-bold text-[var(--text-main)] line-clamp-1">
                    {note.title}
                  </h4>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--bg-page)] text-[var(--text-muted)]">
                    {note.category}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                  {note.content || 'No content'}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-color)] text-xs">
                <span className="text-[10px] text-[var(--text-sub)]">
                  {note.trashed_at ? new Date(note.trashed_at).toLocaleDateString() : 'Trashed'}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onRestore(note.id)}
                    className="flex items-center gap-1 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 font-bold rounded-lg hover:bg-emerald-100 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore</span>
                  </button>

                  <button
                    onClick={() => onPurgeSingle(note.id)}
                    className="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Delete permanently"
                  >
                    <AlertTriangle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
