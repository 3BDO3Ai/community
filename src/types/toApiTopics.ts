import type { Topic } from "@/services/instructor/course-map.api"

export default function toApiTopics(topics: Topic[]) {
  return (topics ?? []).map((t) => ({
    name: t.name,
    value: Number(t.value) || 0,
    tasks: (t.tasks ?? []).map((x) => ({
      name: x.name,
      level: x.level,
      type: t.type ?? "text_lesson",
      value: Number(x.value) || 0
    }))
  }))
}
