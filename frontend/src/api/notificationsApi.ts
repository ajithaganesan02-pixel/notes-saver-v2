import { apiRequest } from './client';
import type { NotificationItem, NotificationStats } from '../types/note';

export const notificationsApi = {
  getAll: async (filter?: string): Promise<NotificationItem[]> => {
    let endpoint = '/notifications?limit=100';
    if (filter === 'unread') endpoint += '&read=0';
    else if (filter === 'read') endpoint += '&read=1';
    else if (filter === 'reminder') endpoint += '&type=reminder';
    else if (filter === 'system') endpoint += '&type=system';
    return apiRequest<NotificationItem[]>(endpoint);
  },

  getStats: async (): Promise<NotificationStats> => {
    return apiRequest<NotificationStats>('/notifications/stats');
  },

  create: async (data: Partial<NotificationItem>): Promise<NotificationItem> => {
    return apiRequest<NotificationItem>('/notifications', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  markRead: async (id: number, read: boolean): Promise<NotificationItem> => {
    return apiRequest<NotificationItem>(`/notifications/${id}/read?read=${read}`, {
      method: 'PUT',
    });
  },

  markAllRead: async (): Promise<{ count: number }> => {
    return apiRequest<{ count: number }>('/notifications/mark-all-read', {
      method: 'PUT',
    });
  },

  delete: async (id: number): Promise<{ message: string }> => {
    return apiRequest<{ message: string }>(`/notifications/${id}`, {
      method: 'DELETE',
    });
  },

  clearAll: async (): Promise<{ count: number }> => {
    return apiRequest<{ count: number }>('/notifications/clear-all', {
      method: 'DELETE',
    });
  },
};
