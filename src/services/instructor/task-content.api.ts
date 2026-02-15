import { api } from '../api/auth.api';

// Get task content for preview
export async function getTaskContent(courseId: string, taskId: string) {
  const response = await api.get(`/instructor/course-map/${courseId}/task/${taskId}/content`);
  return response.data.data;
}

// Save task content
export async function saveTaskContent(courseId: string, taskId: string, payload: any) {
  const response = await api.post(`/instructor/course-map/${courseId}/task/${taskId}/content`, payload);
  return response.data.data;
}
