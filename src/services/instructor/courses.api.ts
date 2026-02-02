import { api } from "../api/auth.api"

export const getInstructorCourses = async ({
  page,
  pageSize
}: {
  page: number
  pageSize: number
}) => {
  const res = await api.get("/instructor/courses", {
    params: {
      page,
      per_page: pageSize
    }
  })
  return res.data
}

export const deleteInstructorCourse = async (courseId: number | string) => {
  const res = await api.delete(`/instructor/course-map/${courseId}`)
  return res.data
}
