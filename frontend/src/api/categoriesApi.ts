import { apiRequest } from './client';
import type { Category } from '../types/note';

export const categoriesApi = {
  getAll: () => apiRequest<Category[]>('/categories'),
  create: (name: string, icon = '📁', color = 'purple') =>
    apiRequest<Category>('/categories', {
      method: 'POST',
      body: JSON.stringify({ name, icon, color }),
    }),
  update: (id: number, name: string, icon?: string, color?: string) =>
    apiRequest<Category>(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, icon, color }),
    }),
  delete: (id: number) =>
    apiRequest<{ id: number }>(`/categories/${id}`, {
      method: 'DELETE',
    }),
};
