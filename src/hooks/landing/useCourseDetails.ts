
import { useQuery } from "@tanstack/react-query"
import { getCourseDetails } from "@/services/public/course.api"

export const useCourseDetails = (courseId: string | number) => {
  return useQuery({
    queryKey: ["courseDetails", courseId],
    queryFn: () => getCourseDetails(courseId),
    enabled: !!courseId,
    staleTime: 0,
    refetchOnMount: 'always',
  })
}
