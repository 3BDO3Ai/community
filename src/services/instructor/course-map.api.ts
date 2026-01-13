import { api } from "../api/auth.api"
import {
  CourseMapApiResponse,
  CreateCourseMapDto
} from "@/types/admin/courses/coursesTypes"

export const createCourseMap = async (payload: CreateCourseMapDto) => {
  const res = await api.post<CourseMapApiResponse>(
    "/instructor/course-map/create",
    payload
  )
  return res
}

export const getCourseMap = async (courseId: number | string) => {
  const res = await api.get<CourseMapApiResponse>(
    `/instructor/course-map/${courseId}`
  )
  return res.data.data
}

export const updateCourseMap = async (
  courseId: number | string,
  payload: CreateCourseMapDto
) => {
  const res = await api.put<CourseMapApiResponse>(
    `/instructor/course-map/${courseId}/update`,
    payload
  )
  return res
}
