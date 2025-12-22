// hooks/useAbout.ts
import { useQuery } from '@tanstack/react-query'
import { getAboutAPI } from '@/services/public/about'

export const useAbout = (locale: string) => {
  return useQuery({
    queryKey: ['about', locale],
    queryFn: () => getAboutAPI(locale),
  })
}
