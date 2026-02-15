import { api } from '../api/auth.api';

export interface CourseInstructor {
  id: number;
  full_name: string;
  email: string;
  avatar: string;
  bio: string;
  role: string;
}

export interface CourseStudent {
  id: number;
  full_name: string | null;
  avatar: string;
  email: string;
  enrolled_at: number;
  amount_paid: string;
}

export interface CourseReview {
  id: number;
  user: {
    id: number;
    full_name: string;
    avatar: string;
  };
  rates: string | number;
  description: string;
  created_at: number;
}

export interface SalesChartData {
  month: string;
  enrollments: number;
  revenue: number;
}

export interface ProgressChart {
  not_started: number;
  in_progress_low: number;
  in_progress_medium: number;
  in_progress_high: number;
  completed: number;
}

export interface WeeklyEngagement {
  name: string;
  date: string;
  views: number;
  comments: number;
  enrollments: number;
}

export interface Course {
  id: number;
  title: string;
  description?: string;
  categoryId?: number;
  level?: string;
  duration?: number;
  price: number | string; // Required field to match CourseRow
  thumbnail?: string;
  status: string; // Required field
  createdAt?: string;
  updatedAt?: string;
  instructorId?: number;
  // API Response Fields
  type?: string;
  image?: string;
  video_demo?: string | null;
  best_ticket_price?: string | null;
  discount_percent?: number;
  language?: string;
  category: string; // Required field to match CourseRow
  capacity?: number | null;
  total_sales?: number;
  total_sales_amount?: number;
  students_count?: number;
  comments_count?: number;
  reviews_count?: number;
  average_rating?: number;
  quizzes_count?: number;
  certified_students_count?: number;
  // Relations
  instructor?: CourseInstructor;
  students?: CourseStudent[];
  reviews?: CourseReview[];
  // Analytics
  sales_chart?: SalesChartData[];
  progress_chart?: ProgressChart;
  weekly_engagement?: WeeklyEngagement[];
  enrollments?: any[];
  rating_distribution?: any[];
  video_count?: number;
  quiz_count?: number;
  completion_rate?: number;
  total_revenue?: number;
  url: string; // Required field to match CourseRow
  created_at?: number;
  updated_at?: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface CoursesData {
  courses: Course[];
  pagination: Pagination;
}

export interface CoursesResponse {
  success: boolean;
  status: string;
  message: string;
  data: CoursesData;
}

// For backwards compatibility
export interface CoursesListResponse {
  courses: Course[];
  total: number;
  page?: number;
  limit?: number;
}

export interface CourseFilters {
  page?: number;
  limit?: number;
  status?: string;
  categoryId?: number;
  search?: string;
}

export async function getCourses(filters?: CourseFilters): Promise<CoursesResponse> {
  const response = await api.get('/instructor/courses', { params: filters });
  return response.data;
}

export async function getCourseById(id: number): Promise<Course> {
  const response = await api.get(`/instructor/courses/${id}`);
  return response.data.data;
}

export async function createCourse(data: Partial<Course>): Promise<Course> {
  const response = await api.post('/instructor/courses', data);
  return response.data;
}

export async function updateCourse(id: number, data: Partial<Course>): Promise<Course> {
  const response = await api.put(`/instructor/courses/${id}`, data);
  return response.data;
}

export async function deleteCourse(id: number): Promise<{ success: boolean; message?: string }> {
  const response = await api.delete(`/instructor/courses/${id}`);
  return response.data || { success: true };
}

export const deleteInstructorCourse = deleteCourse;

export const getCourseDetails = getCourseById;

export const getInstructorCourses = getCourses;

export async function publishCourse(id: number): Promise<Course> {
  const response = await api.post(`/instructor/courses/${id}/publish`);
  return response.data;
}

export async function archiveCourse(id: number): Promise<Course> {
  const response = await api.post(`/instructor/courses/${id}/archive`);
  return response.data;
}
