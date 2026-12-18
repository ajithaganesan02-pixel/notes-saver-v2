import { offlineDb } from './db';
import type { SyncActionType, SyncQueueItem } from '../types/note';
import { notesApi } from '../api/notesApi';

export async function queueSyncAction(
  action: SyncActionType,
  entity: 'note' | 'category' | 'notification',
  entityId?: number,
  payload?: any
): Promise<void> {
  try {
    await offlineDb.syncQueue.add({
      action,
      entity,
      entityId,
      payload,
      created_at: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Failed to queue offline sync action:', error);
  }
}

export async function getPendingSyncCount(): Promise<number> {
  try {
    return await offlineDb.syncQueue.count();
  } catch {
    return 0;
  }
}

export async function processSyncQueue(): Promise<{ synced: number; failed: number }> {
  if (!navigator.onLine) {
    return { synced: 0, failed: 0 };
  }

  let synced = 0;
  let failed = 0;

  try {
    const queueItems: SyncQueueItem[] = await offlineDb.syncQueue.toArray();
    if (!queueItems || queueItems.length === 0) {
      return { synced: 0, failed: 0 };
    }

    for (const item of queueItems) {
      try {
        if (item.entity === 'note') {
          if (item.action === 'create' && item.payload) {
            const created = await notesApi.create(item.payload);
            // If offline ID was negative or temporary, update Dexie record
            if (item.entityId && created.id) {
              await offlineDb.notes.delete(item.entityId);
              await offlineDb.notes.put(created);
            }
          } else if (item.action === 'update' && item.entityId && item.payload) {
            await notesApi.update(item.entityId, item.payload);
          } else if (item.action === 'delete' && item.entityId) {
            await notesApi.softDelete(item.entityId);
          } else if (item.action === 'favorite' && item.entityId) {
            await notesApi.toggleFavorite(item.entityId);
          } else if (item.action === 'reorder' && item.payload) {
            await notesApi.reorder(item.payload);
          }
        }

        // Successfully synced, remove from queue
        if (item.id) {
          await offlineDb.syncQueue.delete(item.id);
        }
        synced++;
      } catch (err) {
        console.warn(`Sync item ${item.id} failed, will retry later:`, err);
        failed++;
      }
    }
  } catch (err) {
    console.error('Error during sync processing:', err);
  }

  return { synced, failed };
}
