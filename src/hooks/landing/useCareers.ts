// hooks/useCareers.ts
import { useQuery } from '@tanstack/react-query'
import { getCareeresAPI } from '@/services/public/careers'

export const useCareers = (locale: string) => {
  return useQuery({
    queryKey: ['careers', locale],
    queryFn: () => getCareeresAPI(locale),
  })
}
