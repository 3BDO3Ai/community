'use client'

import { FilterSection } from './FilterSection'

interface Props {
  instructorNames: string[]
  selectedInstructorNames: string[]
  showAllInstructors: boolean
  onInstructorToggle: (name: string) => void
  onToggleShowAllInstructors: () => void
   isMobile?: boolean;
}

export default function InstructorFilter({
  instructorNames,
  selectedInstructorNames,
  showAllInstructors,
  onInstructorToggle,
  onToggleShowAllInstructors,
}: Props) {
  const visible = showAllInstructors
    ? instructorNames
    : instructorNames.slice(0, 5)

  return (
    <FilterSection
      title="Instructor"
      showToggle={instructorNames.length > 5}
      expanded={showAllInstructors}
      onToggle={onToggleShowAllInstructors}
    >
      {visible.map((name) => (
        <label key={name} className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={selectedInstructorNames.includes(name)}
            onChange={() => onInstructorToggle(name)}
            className="accent-black"
          />
          <span>{name}</span>
        </label>
      ))}
    </FilterSection>
  )
}
