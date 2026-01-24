import { api } from "@/services/api/auth.api"
import { Course } from "@/types/Course"

export const getCourseDetails = async (courseId: string | number) => {
  const res = await api.get<{ data: Course }>(`/instructor/course-management/${courseId}/details`)
  return res.data.data.course
}
