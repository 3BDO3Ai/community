// components/category-tabs/CourseCard.tsx
import Image from "next/image"

export function CourseCard({ course, onClick }: any) {
  return (
    <div
      onClick={onClick}
      className="
        group cursor-pointer rounded-xl border border-[#F2F2F2] bg-white p-4
        hover:shadow-lg transition
      "
    >
      <div className="flex items-center gap-4">
        <div className="relative h-16 w-16 rounded-lg bg-[#F2F2F2] overflow-hidden">
          <Image
            src={course.image || "/images/default-course.png"}
            alt={course.title}
            fill
            className="object-cover"
          />
        </div>

        <div>
          <h3 className="font-semibold text-sm sm:text-base">
            {course.title}
          </h3>
          <p className="text-xs text-secondary-foreground mt-1">
            {course.students_count} Students
          </p>
        </div>
      </div>
    </div>
  )
}
