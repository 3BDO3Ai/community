import { getTaskContent } from "@/services/instructor/task-content.api"
import { useQuery } from "@tanstack/react-query"

export default function useTaskContent(
  courseId?: number,
  taskId?: number,
  enabled = true
) {
  return useQuery({
    queryKey: ["task-content", courseId ?? "no-course", taskId ?? "no-task"],
    enabled: enabled && !!courseId && !!taskId,
    queryFn: () => getTaskContent(String(courseId!), String(taskId!)),
    staleTime: 0,
    refetchOnMount: "always"
  })
}
