import { api } from '../api/auth.api';

export interface TaskInfo {
  id: number;
  courseId: number;
  title: string;
  description?: string;
  type: 'lesson' | 'quiz' | 'assignment' | 'video';
  order: number;
  duration?: number;
  content?: string;
  videoUrl?: string;
  resources?: TaskResource[];
  questions?: TaskQuestion[];
  isPublished?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TaskResource {
  id: number;
  taskId: number;
  title: string;
  type: 'pdf' | 'video' | 'link' | 'document';
  url: string;
  size?: number;
  createdAt?: string;
}

export interface TaskQuestion {
  id: number;
  taskId: number;
  question: string;
  type: 'multiple_choice' | 'true_false' | 'short_answer' | 'essay';
  options?: string[];
  correctAnswer?: string;
  points?: number;
  order: number;
}

export interface TaskSubmission {
  id: number;
  taskId: number;
  studentId: number;
  content?: string;
  answers?: Record<string, any>;
  score?: number;
  feedback?: string;
  submittedAt?: string;
  gradedAt?: string;
}

// Get task information
export async function getTaskInfo(courseId: number, taskId: number): Promise<TaskInfo> {
  const response = await api.get(`/instructor/courses/${courseId}/tasks/${taskId}`);
  return response.data;
}

// Create task
export async function createTask(courseId: number, data: Partial<TaskInfo>): Promise<TaskInfo> {
  const response = await api.post(`/instructor/courses/${courseId}/tasks`, data);
  return response.data;
}

// Update task
export async function updateTask(courseId: number, taskId: number, data: Partial<TaskInfo>): Promise<TaskInfo> {
  const response = await api.put(`/instructor/courses/${courseId}/tasks/${taskId}`, data);
  return response.data;
}

// Delete task
export async function deleteTask(courseId: number, taskId: number): Promise<void> {
  await api.delete(`/instructor/courses/${courseId}/tasks/${taskId}`);
}

// Get task submissions
export async function getTaskSubmissions(courseId: number, taskId: number): Promise<TaskSubmission[]> {
  const response = await api.get(`/instructor/courses/${courseId}/tasks/${taskId}/submissions`);
  return response.data;
}

// Grade submission
export async function gradeSubmission(
  courseId: number,
  taskId: number,
  submissionId: number,
  data: { score: number; feedback?: string }
): Promise<TaskSubmission> {
  const response = await api.post(
    `/instructor/courses/${courseId}/tasks/${taskId}/submissions/${submissionId}/grade`,
    data
  );
  return response.data;
}
