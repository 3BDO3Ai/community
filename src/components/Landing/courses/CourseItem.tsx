'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface CourseItemProps {
  course: any
}

export default function CourseItem({ course }: CourseItemProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  return (
    <div
      onClick={() =>
        router.push(`/en/courses/${course.id}?showAssessment=true`)
      }
      className="flex items-center gap-3 p-2 rounded-lg cursor-pointer
                 hover:bg-gray-50 transition"
    >
      {/* Image */}
      <div className="relative w-17.5 h-17.5 rounded-lg bg-[#fffef9] border-4 border-[#F0F3FF]">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-[#ff7f24]" />
          </div>
        )}

        <Image
          src={course.image || '/images/default-course.png'}
          alt={course.title}
          fill
          className={`object-cover rounded-lg ${
            loading ? 'opacity-0' : 'opacity-100'
          }`}
          onLoad={() => setLoading(false)}
        />
      </div>

      {/* Info */}
      <div className="flex-1">
        <h4 className="text-sm font-semibold text-gray-900 line-clamp-1">
          {course.title}
        </h4>
        <p className="text-xs text-gray-500">
          {course.students_count} Students
        </p>
      </div>
    </div>
  )
}
