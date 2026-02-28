import { api } from '../api/auth.api';

/**
 * Get lesson (task) content for a student to view.
 * Tries the student panel endpoint first, falls back to instructor endpoint.
 * Handles both { data: { task } } and { task } response shapes.
 */
export async function getStudentLessonContent(courseId: string, lessonId: string) {
  const response = await api.get(`/instructor/course-map/${courseId}/task/${lessonId}/content`);
  const raw = response.data;

  // Log the full structure for debugging
  console.log('[LessonAPI] raw response.data:', JSON.stringify(raw)?.slice(0, 500));

  // Detect soft-forbidden / error response
  if (raw?.success === false || raw?.status === 'forbidden') {
    throw new Error(raw?.message || 'Access denied to this lesson');
  }

  // Handle { data: { task: {...} } }  →  returns { task: {...} }
  // Handle { task: {...} }            →  returns { task: {...} }
  // Handle { data: { milestones, goals } } without a task wrapper
  const unwrapped = raw?.data ?? raw;

  // Ensure task shape: if milestones sit directly at root level, wrap them
  if (unwrapped?.milestones && !unwrapped?.task) {
    return { task: unwrapped };
  }

  return unwrapped ?? null;
}
