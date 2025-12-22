'use client'

import { Category } from '@/types/CourseInterface'
import { FilterSection } from './FilterSection'

interface Props {
  categories: Category[]
  selectedCategories: number[]
  showAllCategories: boolean
  onCategoryToggle: (id: number) => void
  onToggleShowAllCategories: () => void
   isMobile?: boolean;
}

export default function CategoryFilter({
  categories,
  selectedCategories,
  showAllCategories,
  onCategoryToggle,
  onToggleShowAllCategories,
}: Props) {
  const visible = showAllCategories ? categories : categories.slice(0, 5)

  return (
    <FilterSection
      title="Categories"
      showToggle={categories.length > 5}
      expanded={showAllCategories}
      onToggle={onToggleShowAllCategories}
    >
      {visible.map((cat) => (
        <label key={cat.id} className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={selectedCategories.includes(cat.id)}
            onChange={() => onCategoryToggle(cat.id)}
            className="accent-black"
          />
          <span className="text-gray-700">{cat.title}</span>
        </label>
      ))}
    </FilterSection>
  )
}
