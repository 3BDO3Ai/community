import { useQuery } from '@tanstack/react-query'
import { getCountriesRegionsAPI } from '@/services/public/countries.api'

export const useCountries = () => {
  return useQuery({
    queryKey: ['countries'],
    queryFn: getCountriesRegionsAPI,
    staleTime: 10 * 60 * 1000,
    refetchOnMount: false,
    retry: 1,
  })
}
