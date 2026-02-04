"use client"
import { useQuery } from "@tanstack/react-query"
import { getCoursesPage } from "@/services/public/courses-new.api"
import { CoursesQueryParams } from "@/components/Landing/courses/coursesPage.tsx"

export const useCoursesPage = (params: CoursesQueryParams) => {
  return useQuery({
    queryKey: ["courses-page", params],
    queryFn: () => getCoursesPage(params),
    
  })
}
