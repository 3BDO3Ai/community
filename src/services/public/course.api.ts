import { Course } from "@/types/Course"
import { publicApi } from "../api/public.api"

export const getCourseDetails = async (courseId: string | number) => {
  const res = await publicApi.get<{ data: { course: Course } }>(`/courses/${courseId}/details-no-slides`)
  return res.data.data.course
}
