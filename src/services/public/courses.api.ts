import { publicApi } from '../api/public.api'

export const getCourses = async () => {
  const res = await publicApi.get('/courses')
  return res.data
}
