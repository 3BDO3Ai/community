import { api } from "../api/auth.api"

export type TopicLevel = "beginner" | "intermediate" | "advanced"
export type TaskType = "slide_lesson" | "text_lesson"

export type CourseMapTask = {
  name: string
  value: number
  type: TaskType
  level: TopicLevel
}

export type CourseMapTopic = {
  name: string
  value: number
  tasks: CourseMapTask[]
}

export type CreateCourseMapDto = {
  course: {
    name: string
    value: number
    description?: string
    category_id?: number
    price?: number
    topics: CourseMapTopic[]
  }
}

export const createCourseMap = async (payload: CreateCourseMapDto) => {
  const res = await api.post("/instructor/course-map/create", payload)
  return res.data
}
