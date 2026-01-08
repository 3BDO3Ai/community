import { useMutation } from "@tanstack/react-query"
import {
  createCourseMap,
  type CreateCourseMapDto
} from "@/services/instructor/course-map.api"
import { toast } from "sonner"

export const useCreateCourseMap = () => {
  return useMutation({
    mutationFn: (payload: CreateCourseMapDto) => createCourseMap(payload),
    onSuccess: (res) => {
      toast.success("res.data.message")
    }
  })
}
