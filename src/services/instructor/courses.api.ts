import { api } from '../api/auth.api'

export const getInstructorCourses = async () => {
  const res = await api.get('/instructor/courses')
  return res.data
}

export const createCourse = async (data: any) => {
  const res = await api.post('/instructor/courses', data)
  return res.data
}

export const deleteCourse = async (id: string) => {
  return api.delete(`/instructor/courses/${id}`)
}
