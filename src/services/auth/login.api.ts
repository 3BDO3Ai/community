import { publicApi } from '../api/public.api'

export const userLogin = async () => {
  const res = await publicApi.post('/login')
  return res.data
}