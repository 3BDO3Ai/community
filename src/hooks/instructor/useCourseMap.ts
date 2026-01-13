import { useQuery } from "@tanstack/react-query"
import { getCourseMap } from "@/services/instructor/course-map.api"

export const useCourseMap = (courseId?: number | string) => {
  return useQuery({
    queryKey: ["course-map", courseId],
    queryFn: () => getCourseMap(courseId as number | string),
    enabled: !!courseId,
    staleTime: 30_000
  })
}
