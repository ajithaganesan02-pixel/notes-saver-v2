import Dexie, { type Table } from 'dexie';
import type { Note, Category, NotificationItem, SyncQueueItem } from '../types/note';

export class NotesSaverDatabase extends Dexie {
  notes!: Table<Note, number>;
  categories!: Table<Category, number>;
  notifications!: Table<NotificationItem, number>;
  syncQueue!: Table<SyncQueueItem, number>;

  constructor() {
    super('NotesSaverV2DB');
    this.version(1).stores({
      notes: '++id, title, category, is_favorite, is_trashed, sort_order, updated_at',
      categories: '++id, name, note_count',
    });
    this.version(2).stores({
      notes: '++id, title, category, is_favorite, is_trashed, sort_order, updated_at',
      categories: '++id, name, note_count',
      notifications: '++id, user_id, notification_type, read_status, created_at',
    });
    this.version(3).stores({
      notes: '++id, title, category, is_favorite, is_trashed, sort_order, updated_at',
      categories: '++id, name, note_count',
      notifications: '++id, user_id, notification_type, read_status, created_at',
      syncQueue: '++id, action, entity, entityId, created_at',
    });
  }
}

export const offlineDb = new NotesSaverDatabase();
