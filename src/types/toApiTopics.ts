import { CourseMapTopic } from "./admin/courses/coursesTypes"

export default function toApiTopics(topics: CourseMapTopic[]) {
  return (topics ?? []).map((t) => ({
    ...(t.id ? { id: t.id } : {}),
    name: t.name,
    value: Number(t.value) || 0,
    tasks: (t.tasks ?? []).map((x) => ({
      ...(x.id ? { id: x.id } : {}),
      name: x.name,
      level: x.level,
      type: t.type ?? "slide_lesson",
      value: Number(x.value) || 0
    }))
  }))
}
