export type NoteColor = 'purple' | 'amber' | 'green' | 'blue' | 'pink';

export type ViewMode = 'grid' | 'list';

export type ActiveTab =
  | 'home'
  | 'all'
  | 'favorites'
  | 'categories'
  | 'notifications'
  | 'trash'
  | 'settings'
  | 'help'
  | 'detail';

export interface Note {
  id: number;
  title: string;
  content: string;
  category: string;
  color: NoteColor;
  is_favorite: boolean;
  is_trashed: boolean;
  trashed_at?: string | null;
  reminder_at?: string | null;
  is_encrypted?: boolean;
  encrypted_data?: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
  note_count: number;
  created_at: string;
}

export type NotificationType = 'reminder' | 'activity' | 'system';

export interface NotificationItem {
  id: number;
  user_id: string;
  title: string;
  message: string;
  notification_type: NotificationType;
  related_note_id?: number | null;
  related_note_title?: string | null;
  read_status: boolean;
  created_at: string;
}

export interface NotificationStats {
  total: number;
  unread: number;
  read: number;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  layoutDensity: 'comfortable' | 'compact';
  defaultView: 'grid' | 'list';
  autoSave: boolean;
  defaultCategory: string;
  showLastModified: boolean;
  confirmDelete: boolean;
}

export type SyncActionType = 'create' | 'update' | 'delete' | 'favorite' | 'reorder';

export interface SyncQueueItem {
  id?: number;
  action: SyncActionType;
  entity: 'note' | 'category' | 'notification';
  entityId?: number;
  payload?: any;
  created_at: string;
}

export interface PWAState {
  isOnline: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  pendingSyncCount: number;
}
