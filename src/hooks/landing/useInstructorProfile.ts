import { useQuery } from '@tanstack/react-query'
import { getInstructorProfileAPI } from '@/services/public/instructors.service'

export const useInstructorProfile = (id: string) => {
  return useQuery({
    queryKey: ['instructor-profile', id],
    queryFn: () => getInstructorProfileAPI(id),
    enabled: !!id,
  })
}
