
import { publicApi } from '../api/public.api'

export const getSurveyAPI = async () => {
  const res = await publicApi.get('/survey')
  return res.data
}