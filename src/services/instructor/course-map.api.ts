import { ApiResponse } from "@/types/coursesPageInterfaces"
import { api } from "../api/auth.api"

export type TopicLevel = "beginner" | "intermediate" | "advanced" | null
export type TaskType = "slide_lesson" | "text_lesson" | string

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
  tasks: CourseMapTask[]
}

export interface CourseMapCourse {
  id?: number
  name: string
  value: number
  description?: string
  price?: number

  category?: string
  status?: string
  is_published?: 0 | 1
  created_at?: string

  topics: CourseMapTopic[]
}

export type Task = {
  id?: number
  name: string
  level: TopicLevel
  value: number
  type: TaskType
  has_content?: boolean
}

export type Topic = {
  id?: number
  name: string
  value: number
  order?: number
  tasks: Task[]
}

export type CreateCourseMapDto = {
  course: Omit<CourseMapCourse, "id" | "status" | "is_published" | "created_at">
}

export type CourseMapDto = {
  course: Required<Pick<CourseMapCourse, "id" | "name" | "value" | "topics">> &
    Omit<CourseMapCourse, "id" | "name" | "value" | "topics">
}

export type CourseMapApiResponse = ApiResponse<{ course: CourseMapCourse }>

export const createCourseMap = async (payload: CreateCourseMapDto) => {
  const res = await api.post<CourseMapApiResponse>(
    "/instructor/course-map/create",
    payload
  )
  return res.data.data
}

export const getCourseMap = async (courseId: number | string) => {
  const res = await api.get<CourseMapApiResponse>(
    `/instructor/course-map/${courseId}`
  )
  return res.data.data
}
