'use client'

import CourseItem from './CourseItem'

interface CategoryCardProps {
  category: any
}

export default function CategoryCard({ category }: CategoryCardProps) {
  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
          <span className="font-bold text-sm">
            {category.title.charAt(0)}
          </span>
        </div>
        <h3 className="text-xl font-medium text-gray-500">
          {category.title}
        </h3>
      </div>

      {/* Courses */}
      <div className="space-y-3 max-h-100 overflow-y-auto scrollbar-thin">
        {category.courses.slice(0, 2).map((course: any) => (
          <CourseItem key={course.id} course={course} />
        ))}
      </div>
    </div>
  )
}
