import { useMutation } from "@tanstack/react-query"
import {
  createCourseMap,
  type CreateCourseMapDto
} from "@/services/instructor/course-map.api"

export const useCreateCourseMap = () => {
  return useMutation({
    mutationFn: (payload: CreateCourseMapDto) => createCourseMap(payload)
  })
}
