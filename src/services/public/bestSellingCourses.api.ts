import { publicApi } from '../api/public.api'

export const getBestsellingCourses = async () => {
  const res = await publicApi.get('/bestselling-courses')
  return res.data
}