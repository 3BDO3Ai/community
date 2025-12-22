import { publicApi } from '@/services/api/public.api'

export const getCountriesRegionsAPI = () =>
  publicApi.get('regions/countries/code')
