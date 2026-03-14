import { Course } from "@/types/Course"
import Cookies from "js-cookie"
import { publicApi } from "../api/public.api"

export const getCourseDetails = async (courseId: string | number) => {
  const token = Cookies.get("token")
  const res = await publicApi.get<{ data: { course: Course } }>(`/courses/${courseId}/details-no-slides`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  })
  return res.data.data.course
}
