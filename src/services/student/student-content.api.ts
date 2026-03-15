import { api } from '../api/auth.api';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface StudentCourseContent {
  id: number;
  title: string;
  description?: string | null;
  slug?: string;
  image?: string | null;
  thumbnail?: string | null;
  price?: number;
  price_with_discount?: number;
  auth_has_bought?: boolean;
  can_view?: boolean;
  topics?: StudentTopic[];
  [key: string]: unknown;
}

export interface StudentTopic {
  id: number;
  title: string;
  description?: string | null;
  order?: number;
  can_view?: boolean;
  tasks?: StudentTask[];
  [key: string]: unknown;
}

export interface StudentTask {
  id: number;
  title?: string;
  name?: string;
  type?: string;
  value?: number;
  level?: string;
  order?: number;
  topic_id?: number;
  can_view?: boolean;
  accessibility?: 'free' | 'paid';
  milestones?: unknown[];
  goals?: string[];
  student_stars?: number;
  current_milestone_id?: number | null;
  [key: string]: unknown;
}

export interface StudentStarsPayload {
  student_stars: number;
}

export interface StudentMilestonePayload {
  current_milestone_id: number;
}

/** Shape returned when access is denied (not enrolled / not purchased) */
export interface AccessDeniedError extends Error {
  code: 'NOT_ENROLLED';
  courseId: string;
  courseTitle?: string;
  price?: number;
  priceWithDiscount?: number;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function isAccessDenied(raw: unknown): boolean {
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as Record<string, unknown>;
  if (r['success'] !== false) return false;
  const msg = String(r['message'] ?? '').toLowerCase();
  // Deliberately narrow: do NOT match on 'not' alone — far too broad and causes false positives
  // for enrolled users when the API returns generic failure messages.
  return (
    msg.includes('access') ||
    msg.includes('enroll') ||
    msg.includes('bought') ||
    msg.includes('purchas') ||
    msg.includes('not enrolled') ||
    msg.includes('not purchased')
  );
}

function buildAccessDeniedError(
  courseId: string,
  raw: Record<string, unknown>
): AccessDeniedError {
  const err = new Error(
    String(raw['message'] ?? 'You need to purchase this course to access the content.')
  ) as AccessDeniedError;
  err.code = 'NOT_ENROLLED';
  err.courseId = courseId;
  // Try to grab course price info if it was returned alongside the error
  const data = (raw['data'] ?? {}) as Record<string, unknown>;
  err.courseTitle = String(data['title'] ?? '');
  err.price = Number(data['price'] ?? 0);
  err.priceWithDiscount = Number(data['price_with_discount'] ?? err.price);
  return err;
}

// ─── API Functions ────────────────────────────────────────────────────────────

function wrapAxios403(courseId: string, err: unknown): never {
  const axiosErr = err as { response?: { status?: number; data?: unknown } };
  if (axiosErr?.response?.status === 403) {
    const data = (axiosErr.response.data ?? {}) as Record<string, unknown>;
    throw buildAccessDeniedError(courseId, data);
  }
  throw err;
}

/**
 * Get full course content with access check.
 * GET /api/panel/student-content/courses/{courseId}
 *
 * Returns the course structure (topics + tasks) for students.
 * Throws an AccessDeniedError when the user has not purchased the course.
 */
export async function getStudentCourseContent(courseId: string): Promise<StudentCourseContent> {
  let response: { data: unknown };
  try {
    response = await api.get(`/panel/student-content/courses/${courseId}`);
  } catch (err) {
    wrapAxios403(courseId, err);
  }
  const raw = response!.data as Record<string, unknown>;

  console.log('[StudentContentAPI] getStudentCourseContent raw:', JSON.stringify(raw)?.slice(0, 400));

  if (isAccessDenied(raw)) {
    throw buildAccessDeniedError(courseId, raw as Record<string, unknown>);
  }

  if (raw?.success === false) {
    throw new Error(String(raw?.message ?? 'Failed to load course content'));
  }

  // API wraps course data under data.course
  const dataObj = (raw?.data ?? raw) as Record<string, unknown>;
  const course = (dataObj?.course ?? dataObj) as StudentCourseContent;

  // Check can_view flag — skip if auth_has_bought confirms the user already enrolled
  if (course?.can_view === false && course?.auth_has_bought !== true) {
    throw buildAccessDeniedError(courseId, {
      message: 'You need to purchase this course to access the content.',
      data: course as unknown as Record<string, unknown>,
    });
  }

  return course;
}

/**
 * Get topic content with access check.
 * GET /api/panel/student-content/courses/{courseId}/topics/{topicId}
 *
 * Throws an AccessDeniedError when the user has not purchased this topic/course.
 */
export async function getStudentTopicContent(
  courseId: string,
  topicId: string
): Promise<StudentTopic> {
  let response: { data: unknown };
  try {
    response = await api.get(`/panel/student-content/courses/${courseId}/topics/${topicId}`);
  } catch (err) {
    wrapAxios403(courseId, err);
  }
  const raw = response!.data as Record<string, unknown>;

  console.log('[StudentContentAPI] getStudentTopicContent raw:', JSON.stringify(raw)?.slice(0, 400));

  if (isAccessDenied(raw)) {
    throw buildAccessDeniedError(courseId, raw as Record<string, unknown>);
  }

  if (raw?.success === false) {
    throw new Error(String(raw?.message ?? 'Failed to load topic content'));
  }

  // API wraps topic data under data.topic
  const dataObj = (raw?.data ?? raw) as Record<string, unknown>;
  const topic = (dataObj?.topic ?? dataObj) as StudentTopic;

  // Check can_view flag — skip if auth_has_bought confirms the user already enrolled
  if (topic?.can_view === false && (topic as any)?.auth_has_bought !== true) {
    throw buildAccessDeniedError(courseId, {
      message: 'You need to purchase this course to access this topic.',
      data: topic as unknown as Record<string, unknown>,
    });
  }

  return topic;
}

/**
 * Get task content with access check.
 * GET /api/panel/student-content/courses/{courseId}/tasks/{taskId}
 *
 * Returns the milestones/slides data for the task.
 * Throws an AccessDeniedError when the user has not purchased the course.
 */
export async function getStudentTaskContent(
  courseId: string,
  taskId: string
): Promise<StudentTask> {
  let response: { data: unknown };
  try {
    response = await api.get(`/panel/student-content/courses/${courseId}/tasks/${taskId}`);
  } catch (err) {
    wrapAxios403(courseId, err);
  }
  const raw = response!.data as Record<string, unknown>;

  console.log('[StudentContentAPI] getStudentTaskContent raw:', JSON.stringify(raw)?.slice(0, 400));

  if (isAccessDenied(raw)) {
    throw buildAccessDeniedError(courseId, raw as Record<string, unknown>);
  }

  if (raw?.success === false) {
    throw new Error(String(raw?.message ?? 'Failed to load task content'));
  }

  // API wraps task data under data.task
  const dataObj = (raw?.data ?? raw) as Record<string, unknown>;
  const task = (dataObj?.task ?? dataObj) as StudentTask;

  // Check can_view flag — skip if auth_has_bought confirms the user already enrolled
  if (task?.can_view === false && task?.auth_has_bought !== true) {
    throw buildAccessDeniedError(courseId, {
      message: 'You need to purchase this course to access this lesson.',
      data: task as unknown as Record<string, unknown>,
    });
  }

  return task;
}

/**
 * Mark a course as completed.
 * Tries multiple method/endpoint combinations until one succeeds (405 = wrong method, try next).
 */
export async function markCourseComplete(courseId: string): Promise<void> {
  const attempts: Array<{ label: string; call: () => Promise<unknown> }> = [
    // Most likely: PUT on the student-content complete route
    { label: 'PUT student-content complete', call: () => api.put(`/panel/student-content/courses/${courseId}/complete`, { is_completed: true }) },
    // POST variant
    { label: 'POST student-content complete', call: () => api.post(`/panel/student-content/courses/${courseId}/complete`, { is_completed: true }) },
    // PUT on dashboard courses
    { label: 'PUT dashboard course', call: () => api.put(`/panel/dashboard/courses/${courseId}`, { is_completed: true }) },
    // PATCH on student-content course
    { label: 'PATCH student-content course', call: () => api.patch(`/panel/student-content/courses/${courseId}`, { is_completed: true }) },
    // POST on dashboard complete
    { label: 'POST dashboard complete', call: () => api.post(`/panel/dashboard/courses/${courseId}/complete`, { is_completed: true }) },
  ];

  for (const { label, call } of attempts) {
    try {
      await call();
      console.log(`[StudentContentAPI] markCourseComplete succeeded via: ${label}`);
      return;
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404 || status === 405) {
        console.warn(`[StudentContentAPI] ${label} → ${status}, trying next...`);
        continue;
      }
      // Any other error (401, 422, 500) — log and stop
      console.error(`[StudentContentAPI] markCourseComplete failed with ${status}:`, err);
      return;
    }
  }

  console.error('[StudentContentAPI] markCourseComplete — no working endpoint found. Please confirm the backend URL with the API team.');
}

/**
 * Add one star for the current student in the active task context.
 * POST /api/panel/student-content/add-star
 */
export async function addStudentStar(courseId?: number, reason?: string): Promise<StudentStarsPayload> {
  const body: Record<string, unknown> = {};
  if (courseId != null) body.course_id = courseId;
  if (reason) body.reason = reason;
  const response = await api.post('/panel/student-content/add-star', Object.keys(body).length ? body : undefined);
  const raw = response?.data as Record<string, unknown>;

  if (raw?.success === false) {
    throw new Error(String(raw?.message ?? 'Failed to add star'));
  }

  const payload = (raw?.data ?? raw) as Record<string, unknown>;
  return {
    student_stars: Number(payload?.student_stars ?? 0),
  };
}

/**
 * Update the student's current milestone for a task.
 * POST /api/panel/student-content/courses/{courseId}/tasks/{taskId}/milestone
 */
export async function updateStudentTaskMilestone(
  courseId: string,
  taskId: string,
  milestoneId: number
): Promise<StudentMilestonePayload> {
  const response = await api.post(
    `/panel/student-content/courses/${courseId}/tasks/${taskId}/milestone`,
    { milestone_id: milestoneId }
  );
  const raw = response?.data as Record<string, unknown>;

  if (raw?.success === false) {
    throw new Error(String(raw?.message ?? 'Failed to update milestone'));
  }

  const payload = (raw?.data ?? raw) as Record<string, unknown>;
  return {
    current_milestone_id: Number(payload?.current_milestone_id ?? 0),
  };
}
