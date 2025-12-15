import { publicApi } from '../api/public.api'

export const getCategories = async () => {
  const res = await publicApi.get('/categories')
  return res.data
}