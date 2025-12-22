import { useQuery } from '@tanstack/react-query'
import {
  instructorsAPIPagination,
  getAllInstructorsAPI,
} from '@/services/public/instructors.service'

export const useInstructors = (page = 1) => {
  return useQuery({
    queryKey: ['instructors', page],
    queryFn: () => instructorsAPIPagination(page),
    refetchOnMount: false,
  })
}

export const useAllInstructors = (categories?: number[]) => {
  return useQuery({
    queryKey: ['all-instructors', categories],
    queryFn: () => getAllInstructorsAPI(categories),
    enabled: true,
  })
}
