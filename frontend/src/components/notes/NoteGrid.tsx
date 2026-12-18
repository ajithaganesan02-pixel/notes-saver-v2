import React from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { NoteCard } from './NoteCard';
import type { Note, ViewMode } from '../../types/note';

interface SortableNoteItemProps {
  note: Note;
  isTrashMode?: boolean;
  onOpenDetail: (note: Note) => void;
  onToggleFavorite?: (id: number) => void;
  onEdit?: (note: Note) => void;
  onDelete?: (id: number) => void;
  onRestore?: (id: number) => void;
}

const SortableNoteItem: React.FC<SortableNoteItemProps> = (props) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props.note.id,
    disabled: props.isTrashMode,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
    zIndex: isDragging ? 50 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <NoteCard {...props} />
    </div>
  );
};

interface NoteGridProps {
  notes: Note[];
  viewMode: ViewMode;
  isTrashMode?: boolean;
  onReorder: (newNotes: Note[]) => void;
  onOpenDetail: (note: Note) => void;
  onToggleFavorite?: (id: number) => void;
  onEdit?: (note: Note) => void;
  onDelete?: (id: number) => void;
  onRestore?: (id: number) => void;
  onOpenCreateModal?: () => void;
}

export const NoteGrid: React.FC<NoteGridProps> = ({
  notes,
  viewMode,
  isTrashMode = false,
  onReorder,
  onOpenDetail,
  onToggleFavorite,
  onEdit,
  onDelete,
  onRestore,
  onOpenCreateModal,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    if (isTrashMode) return;
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = notes.findIndex((n) => n.id === active.id);
      const newIndex = notes.findIndex((n) => n.id === over.id);
      const reordered = arrayMove(notes, oldIndex, newIndex);
      onReorder(reordered);
    }
  };

  if (notes.length === 0) {
    return (
      <div id="allNotesContainer" className={viewMode === 'list' ? 'notes-list' : 'notes-grid'}>
        <div
          className="empty-notes-view"
          style={{ gridColumn: '1 / -1', padding: '60px 20px', textAlign: 'center' }}
        >
          <h3
            style={{
              fontSize: '1.2rem',
              fontWeight: 800,
              color: 'var(--text-main)',
              marginBottom: '8px',
            }}
          >
            No notes found
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            {isTrashMode
              ? 'Your trash is completely clean.'
              : 'Capture your thoughts and organize your day now.'}
          </p>
          {!isTrashMode && onOpenCreateModal && (
            <button
              className="btn-add-note-action"
              onClick={onOpenCreateModal}
              style={{ margin: '0 auto' }}
            >
              + Add Note
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={notes.map((n) => n.id)} strategy={rectSortingStrategy}>
        <div id="allNotesContainer" className={viewMode === 'list' ? 'notes-list' : 'notes-grid'}>
          {notes.map((note) => (
            <SortableNoteItem
              key={note.id}
              note={note}
              isTrashMode={isTrashMode}
              onOpenDetail={onOpenDetail}
              onToggleFavorite={onToggleFavorite}
              onEdit={onEdit}
              onDelete={onDelete}
              onRestore={onRestore}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
};
