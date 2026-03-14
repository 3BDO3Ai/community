import { getStudentTaskContent, AccessDeniedError } from './student-content.api';

export type { AccessDeniedError };

/**
 * Get lesson (task) content for a student via the student-content API.
 * GET /api/panel/student-content/courses/{courseId}/tasks/{taskId}
 *
 * Normalises the response so downstream components always receive:
 *   { milestones: [...], goals: [...], taskName: string }
 *
 * Throws an AccessDeniedError (code === 'NOT_ENROLLED') when the user
 * has not purchased the course, so the caller can show a purchase modal.
 */
export async function getStudentLessonContent(courseId: string, lessonId: string) {
  // getStudentTaskContent now unwraps data.task automatically,
  // so `raw` is the task object: { id, name, milestones, goals, ... }
  const raw = await getStudentTaskContent(courseId, lessonId);

  console.log('[LessonAPI] task data keys:', Object.keys(raw));

  // Primary shape: { milestones: [...], goals: [...], name: "..." }
  if (raw?.milestones) {
    return {
      milestones: raw.milestones,
      goals: (raw.goals as string[]) ?? [],
      taskName: (raw.name as string) ?? (raw.title as string) ?? '',
      studentStars: Number(raw.student_stars ?? 0),
      currentMilestoneId:
        raw.current_milestone_id == null ? null : Number(raw.current_milestone_id),
    };
  }

  // Fallback: in case the response still has a nested task wrapper
  const task = (raw as Record<string, unknown>)?.['task'] as Record<string, unknown> | undefined;
  if (task?.milestones) {
    return {
      milestones: task.milestones,
      goals: (task.goals as string[]) ?? [],
      taskName: (task.name as string) ?? (task.title as string) ?? '',
      studentStars: Number(task.student_stars ?? 0),
      currentMilestoneId:
        task.current_milestone_id == null ? null : Number(task.current_milestone_id),
    };
  }

  // No milestones found
  return {
    milestones: [],
    goals: [],
    taskName: (raw?.name as string) ?? (raw?.title as string) ?? '',
    studentStars: Number(raw?.student_stars ?? 0),
    currentMilestoneId:
      raw?.current_milestone_id == null ? null : Number(raw?.current_milestone_id),
  };
}
