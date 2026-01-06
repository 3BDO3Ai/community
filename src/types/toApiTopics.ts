import type { Topic } from "@/components/admin/topics/topics-tasks-form"
import type {
  CourseMapTopic,
  TaskType,
  TopicLevel
} from "@/services/instructor/course-map.api"

const toApiTopics = (topics: Topic[] = []): CourseMapTopic[] => {
  return topics.map((t) => ({
    name: t.name ?? "",
    value: Number(t.value ?? 0),
    tasks: (t.tasks ?? []).map((task: any) => ({
      name: task.name ?? "",
      value: Number(task.value ?? 0),
      // if your form already has task.type and task.level, keep them
      type: (task.type ?? "text_lesson") as TaskType,
      level: (task.level ?? "beginner") as TopicLevel
    }))
  }))
}

export default toApiTopics
