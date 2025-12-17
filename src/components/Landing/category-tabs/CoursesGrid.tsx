// components/category-tabs/CoursesGrid.tsx
import { CourseCard } from "./CourseCard"
import { useRouter } from "next/navigation"
import { useLocale } from "next-intl"

export function CoursesGrid({ courses }: { courses: any[] }) {
  const router = useRouter()
  const locale = useLocale()

  if (!courses.length) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        No courses available
      </div>
    )
  }

  return (
    <div
      className="
        grid gap-6
        grid-cols-1
        sm:grid-cols-2
        lg:grid-cols-3
        xl:grid-cols-4
      "
    >
      {courses.slice(0, 4).map(course => (
        <CourseCard
          key={course.id}
          course={course}
          onClick={() =>
            router.push(`/${locale}/courses/${course.id}`)
          }
        />
      ))}
    </div>
  )
}
