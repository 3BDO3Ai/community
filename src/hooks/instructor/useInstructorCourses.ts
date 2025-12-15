import { useQuery } from '@tanstack/react-query'
import { getInstructorCourses } from '@/services/instructor/courses.api'

export const useInstructorCourses = () => {
  return useQuery({
    queryKey: ['instructor-courses'],
    queryFn: getInstructorCourses,
  })
}
