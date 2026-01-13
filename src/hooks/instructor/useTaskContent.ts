import { getTaskInfo } from "@/services/instructor/task-info.api"
import { useQuery } from "@tanstack/react-query"

export default function useTaskContent(
  courseId?: number,
  taskId?: number,
  enabled = true
) {
  return useQuery({
    queryKey: ["task-content", courseId ?? "no-course", taskId ?? "no-task"],
    enabled: enabled && !!courseId && !!taskId,
    queryFn: () => getTaskInfo(courseId!, taskId!),
    staleTime: 0,
    refetchOnMount: "always"
  })
}
