import { useMutation } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { createCourseMap } from "@/services/instructor/course-map.api"
import type { CreateCourseMapDto } from "@/types/admin/courses/coursesTypes"
import nProgress from "nprogress"

export const useCreateCourseMap = (locale: string) => {
  const router = useRouter()

  return useMutation({
    mutationFn: (payload: CreateCourseMapDto) => createCourseMap(payload),
    onSuccess: (res) => {
      if (res.data.success) {
        toast.success(res?.data?.message ?? "Course created")
        nProgress.start()
        router.push(`/${locale}/admin/instructor/courses`)
        router.refresh()
      } else {
        toast.error(res?.data?.message ?? "")
      }
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? err?.message ?? "Failed")
    }
  })
}
