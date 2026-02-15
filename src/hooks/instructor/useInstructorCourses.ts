import { useQuery, keepPreviousData } from "@tanstack/react-query"
import { getInstructorCourses } from "@/services/instructor/courses.api"

type InstructorCoursesParams = {
  page: number
  pageSize: number
}

export const useInstructorCourses = ({
  page,
  pageSize
}: InstructorCoursesParams) => {
  return useQuery({
    queryKey: ["instructor-courses", page, pageSize],
    queryFn: () => getInstructorCourses({ page, limit: pageSize }),
    placeholderData: keepPreviousData,
    refetchOnMount: "always",
    staleTime: 0,
    refetchOnWindowFocus: true
  })
}
