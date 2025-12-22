import Image from 'next/image'

export function InstructorStats({ instructor }: any) {
  const stats = [
    { icon: '/images/followers-instructor.png', label: 'Followers', value: instructor.followers_count },
    { icon: '/images/student-courses.svg', label: 'Students', value: instructor.students_count },
    { icon: '/images/book.svg', label: 'Courses', value: instructor.courses_count },
    { icon: '/images/timer.svg', label: 'Hours', value: instructor.total_hours },
  ]

  return (
    <div className="grid grid-cols-2 gap-4">
      {stats.map((s, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <Image src={s.icon} width={18} height={18} alt={s.label} />
          <span>
            {s.label} <b>{s.value}</b>
          </span>
        </div>
      ))}
    </div>
  )
}
