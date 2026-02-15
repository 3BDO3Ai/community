import { api } from '../api/auth.api';

export interface Category {
  id: number;
  name: string;
  description?: string;
  slug?: string;
  parentId?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoriesResponse {
  categories: Category[];
  total: number;
}

export async function getCategories(): Promise<CategoriesResponse> {
  const response = await api.get('/instructor/categories');
  return response.data;
}

export async function getCategoryById(id: number): Promise<Category> {
  const response = await api.get(`/instructor/categories/${id}`);
  return response.data;
}

export async function createCategory(data: Partial<Category>): Promise<Category> {
  const response = await api.post('/instructor/categories', data);
  return response.data;
}

export async function updateCategory(id: number, data: Partial<Category>): Promise<Category> {
  const response = await api.put(`/instructor/categories/${id}`, data);
  return response.data;
}

export async function deleteCategory(id: number): Promise<void> {
  await api.delete(`/instructor/categories/${id}`);
}
