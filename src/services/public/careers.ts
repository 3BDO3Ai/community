
import { publicApi } from '../api/public.api'

export const getCareeresAPI = async (_locale: string) => {
  const res = await publicApi.get('/careers')
  return res.data
}

export const getSingleCareerAPI = async (id: string, _locale: string) => {
  const res = await publicApi.get(`/careers/${id}`)
  return res.data
}