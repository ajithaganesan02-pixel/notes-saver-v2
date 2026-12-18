import { apiRequest } from './client';
import type { Note } from '../types/note';

export const notesApi = {
  getAll: (category?: string, search?: string, sort = 'latest') => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.append('category', category);
    if (search) params.append('search', search);
    if (sort) params.append('sort', sort);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiRequest<Note[]>(`/notes${query}`);
  },

  getFavorites: () => {
    return apiRequest<Note[]>('/notes/favorites');
  },

  getById: (id: number) => {
    return apiRequest<Note>(`/notes/${id}`);
  },

  create: (data: Partial<Note>) => {
    return apiRequest<Note>('/notes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: (id: number, data: Partial<Note>) => {
    return apiRequest<Note>(`/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  toggleFavorite: (id: number) => {
    return apiRequest<Note>(`/notes/${id}/favorite`, {
      method: 'POST',
    });
  },

  softDelete: (id: number) => {
    return apiRequest<{ id: number }>(`/notes/${id}`, {
      method: 'DELETE',
    });
  },

  reorder: (items: { id: number; sort_order: number }[]) => {
    return apiRequest<boolean>('/notes/reorder', {
      method: 'POST',
      body: JSON.stringify({ items }),
    });
  },

  getTrash: () => {
    return apiRequest<Note[]>('/trash');
  },

  restore: (id: number) => {
    return apiRequest<Note>(`/trash/${id}/restore`, {
      method: 'POST',
    });
  },

  purgeSingle: (id: number) => {
    return apiRequest<{ id: number }>(`/trash/${id}`, {
      method: 'DELETE',
    });
  },

  clearTrash: () => {
    return apiRequest<{ purged: number }>('/trash', {
      method: 'DELETE',
    });
  },
};
