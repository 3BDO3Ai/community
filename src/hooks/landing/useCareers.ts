// hooks/useCareers.ts
import { useQuery } from '@tanstack/react-query'
import { getCareeresAPI, getSingleCareerAPI } from '@/services/public/careers'

export const useCareers = (locale: string) => {
  return useQuery({
    queryKey: ['careers', locale],
    queryFn: () => getCareeresAPI(locale),
  })
}

export const useSingleCareer = (id: string, locale: string) => {
  return useQuery({
    queryKey: ['careers', id, locale],
    queryFn: () => getSingleCareerAPI(id, locale),
  })
}