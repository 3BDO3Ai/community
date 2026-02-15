import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { deleteInstructorCourse } from "@/services/instructor/courses.api"

export const useDeleteInstructorCourse = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (courseId: number | string) => deleteInstructorCourse(Number(courseId)),
    onSuccess: (res) => {
      if (res.success) {
        toast.success(res?.message ?? "Course deleted successfully")
        queryClient.invalidateQueries({ queryKey: ["instructor-courses"] })
      } else {
        toast.error(res?.message ?? "Failed to delete course")
      }
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ?? err?.message ?? "Failed to delete course"
      )
    }
  })
}
