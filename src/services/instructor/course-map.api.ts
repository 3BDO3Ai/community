import { api } from '../api/auth.api';

export interface CourseMapItem {
  id: number;
  courseId: number;
  title: string;
  type: 'module' | 'lesson' | 'quiz' | 'assignment';
  order: number;
  parentId?: number;
  duration?: number;
  content?: string;
  isPublished?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CourseMap {
  courseId: number;
  items: CourseMapItem[];
  total: number;
  course?: {
    id: number;
    title: string;
    topics?: any[];
  };
}

export interface CreateCourseMapItemData {
  courseId: number;
  title: string;
  type: 'module' | 'lesson' | 'quiz' | 'assignment';
  order: number;
  parentId?: number;
  duration?: number;
  content?: string;
  isPublished?: boolean;
}

export async function getCourseMap(courseId: number): Promise<CourseMap> {
  const response = await api.get(`/instructor/course-map/${courseId}`);
  return response.data.data;
}

export async function getCourseMapItem(courseId: number, itemId: number): Promise<CourseMapItem> {
  const response = await api.get(`/instructor/course-map/${courseId}/task/${itemId}`);
  return response.data.data;
}

export async function createCourseMapItem(data: CreateCourseMapItemData): Promise<CourseMapItem> {
  const response = await api.post(`/instructor/course-map/${data.courseId}/task`, data);
  return response.data.data;
}

export async function updateCourseMapItem(
  courseId: number,
  itemId: number,
  data: Partial<CourseMapItem>
): Promise<CourseMapItem> {
  const response = await api.put(`/instructor/course-map/${courseId}/task/${itemId}`, data);
  return response.data.data;
}

export async function deleteCourseMapItem(courseId: number, itemId: number): Promise<void> {
  await api.delete(`/instructor/course-map/${courseId}/task/${itemId}`);
}

export async function reorderCourseMapItems(
  courseId: number,
  items: { id: number; order: number }[]
): Promise<CourseMap> {
  const response = await api.put(`/instructor/course-map/${courseId}/reorder`, { items });
  return response.data.data;
}

export async function createCourseMap(data: any): Promise<any> {
  const response = await api.post('/instructor/course-map/create', data);
  return response;
}

export async function updateCourseMap(courseId: number, data: any): Promise<any> {
  const response = await api.put(`/instructor/course-map/${courseId}/update`, data);
  return response;
}

export async function publishCourseMap(courseId: number): Promise<any> {
  const response = await api.post(`/instructor/course-map/${courseId}/publish`);
  return response.data.data;
}

export async function unpublishCourseMap(courseId: number): Promise<any> {
  const response = await api.post(`/instructor/course-map/${courseId}/unpublish`);
  return response.data.data;
}

export async function deleteCourseMap(courseId: number): Promise<void> {
  await api.delete(`/instructor/course-map/${courseId}`);
}
