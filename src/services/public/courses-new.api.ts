import { CoursesQueryParams } from "@/types/coursesPageInterfaces"
import { publicApi } from "../api/public.api"

export const getCoursesPage = async (
  params: CoursesQueryParams
) => {
  const res = await publicApi.get("/courses-simplified", {
    params,
  })

  return res.data
}
