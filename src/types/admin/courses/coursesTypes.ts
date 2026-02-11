import { ApiResponse } from "@/types/coursesPageInterfaces"

/** =========================
 *  Shared enums / constants
 *  ========================= */

export const TOPIC_LEVELS = ["beginner", "intermediate", "advanced"] as const
export type TopicLevel = (typeof TOPIC_LEVELS)[number]

// If you want strict known types + allow future/custom types safely:
export const TASK_TYPES = ["slide_lesson", "slide_lesson"] as const
export type TaskType = (typeof TASK_TYPES)[number] | (string & {})

export const TOPIC_TYPES = ["slide_lesson"] as const
export type TopicType = (typeof TOPIC_TYPES)[number] | (string & {})

export type CourseStatus = "draft" | "published" | "archived" | (string & {})

/** =========================
 *  API / Domain Models
 *  ========================= */

export interface CourseMapTask {
  id?: number
  name: string
  value: number
  type: TaskType
  level: TopicLevel
  has_content?: boolean
}

export interface CourseMapTopic {
  id?: number
  name: string
  value: number
  order?: number
  type?: TopicType
  tasks: CourseMapTask[]
}

export interface CourseMapCourse {
  id?: number
  name: string
  value: number
  description?: string
  price?: number

  category_id?: string
  status?: CourseStatus
  is_published?: 0 | 1
  created_at?: string

  topics: CourseMapTopic[]
}

/** =========================
 *  DTOs (requests / responses)
 *  ========================= */

// What you send when creating/updating
export type CourseMapCourseUpsert = Omit<
  CourseMapCourse,
  "id" | "status" | "is_published" | "created_at"
>

export type CreateCourseMapDto = {
  course: CourseMapCourseUpsert
}

// What you receive (course exists => must have id/name/value/topics)
export type CourseMapCourseRead = CourseMapCourse &
  Required<Pick<CourseMapCourse, "id" | "name" | "value" | "topics">>

export type CourseMapDto = {
  course: CourseMapCourseRead
}

export type CourseMapApiResponse = ApiResponse<{ course: CourseMapCourseRead }>

/** =========================
 *  FORM Types (user input)
 *  =========================
 *  Notice: user never inputs topic.value or course.value.
 *  They only input tasks values, then you compute totals.
 */

export type CourseMapFormTask = {
  name: string
  level: TopicLevel
  value: number
  type: TaskType
  has_content?: boolean
  id: number
}

export type CourseMapFormTopic = {
  id?: number
  name: string
  type?: TopicType
  order?: number
  tasks: CourseMapFormTask[]
  isClosed?: boolean
}

export type CourseMapFormValues = {
  name: string
  price: number
  category_id?: string
  topics: CourseMapFormTopic[]
}
