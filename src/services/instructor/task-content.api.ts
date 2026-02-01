import { api } from "../api/auth.api"

export type SaveTaskContentPayload = {
  goals?: string[]
  milestones: Array<{
    title: string
    description: string
    study_time: number
    milestone_type: string
    slides: any[]
  }>
}

export async function saveTaskContent(
  courseId: number,
  taskId: number,
  payload: SaveTaskContentPayload
) {
  const res = await api.post(
    `/instructor/course-map/${courseId}/task/${taskId}/content`,
    payload
  )
  return res.data
}

export async function getTaskContent(courseId: number, taskId: number) {
  const res = await api.get(
    `/instructor/course-map/${courseId}/task/${taskId}/content`
  )
  return res.data
}
