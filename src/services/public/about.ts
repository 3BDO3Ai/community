
import { publicApi } from '../api/public.api'

export const getAboutAPI = async (locale: string) => {
  const res = await publicApi.get('/about-us')
  return res.data
}