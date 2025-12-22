export function InstructorBadges({ badges }: any) {
  if (!badges?.length) return null

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      {badges.map((b: any, i: number) => (
        <span
          key={i}
          className="px-3 py-1 text-sm bg-blue-100 rounded-lg"
        >
          #{b.title}
        </span>
      ))}
    </div>
  )
}
