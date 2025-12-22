import { publicApi } from '../api/public.api'

export const getCategories = async () => {
  const res = await publicApi.get('/categories')
  return res.data
}
export const getDevelopmentCategoriesAPI = async () => {
  const res = await publicApi.get('/categories')
  return res.data
}
export const getCategoriesCourses = async () => {
  const res = await publicApi.get('/categories-with-courses')
  return res.data
}