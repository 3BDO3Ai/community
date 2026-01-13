import { api } from "../api/auth.api"

export const getTaskInfo = async (courseId: number, taskId: number) => {
  // const res = await api.get(`/instructor/course-map/3054/task/76/content`, {})
  const res = await api.get(
    `/instructor/course-map/${courseId}/task/${taskId}/content`,
    {}
  )

  return res.data
}
