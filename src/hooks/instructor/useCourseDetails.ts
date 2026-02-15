import { useQuery } from "@tanstack/react-query"
import { getCourseDetails } from "@/services/instructor/courses.api"

export function useCourseDetails(courseId: number | string) {
  return useQuery({
    queryKey: ["instructor", "course-details", courseId],
    queryFn: () => getCourseDetails(typeof courseId === 'string' ? parseInt(courseId, 10) : courseId),
    enabled: !!courseId
  })
}
