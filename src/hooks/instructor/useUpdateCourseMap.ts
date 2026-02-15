import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { updateCourseMap } from "@/services/instructor/course-map.api"
import type { CreateCourseMapDto } from "@/types/admin/courses/coursesTypes"
import nProgress from "nprogress"

export const useUpdateCourseMap = (
  courseId: number | string,
  locale: string,
  onSuccessCallback?: () => void
) => {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateCourseMapDto) =>
      updateCourseMap(typeof courseId === 'string' ? parseInt(courseId, 10) : courseId, payload),
    onSuccess: (res) => {
      if (res.data.success) {
        queryClient.invalidateQueries({ queryKey: ["course-map", courseId] })

        // If callback provided, call it instead of redirecting immediately
        if (onSuccessCallback) {
          onSuccessCallback()
        } else {
          toast.success(res?.data?.message ?? "Course updated")
          nProgress.start()
          router.push(`/${locale}/admin/instructor/courses`)
          router.refresh()
        }
      } else {
        toast.error(res?.data?.message ?? "")
      }
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? err?.message ?? "Failed")
    }
  })
}
