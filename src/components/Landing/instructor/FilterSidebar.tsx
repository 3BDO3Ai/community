'use client'

import { motion } from 'framer-motion'
import { Category } from '@/types/CourseInterface'
import CategoryFilter from './CategoryFilter'
import InstructorFilter from './InstructorFilter'
import RatingFilter from './RatingFilter'

interface Props {
  categories: Category[]
  instructorNames: string[]
  uniqueRates: number[]
  selectedCategories: number[]
  selectedInstructorNames: string[]
  selectedRates: number[]
  showAllCategories: boolean
  showAllInstructors: boolean
  showAllRates: boolean
  onCategoryToggle: (id: number) => void
  onInstructorToggle: (name: string) => void
  onRateToggle: (rate: number) => void
  onClearAllCategories: () => void
  onToggleShowAllCategories: () => void
  onToggleShowAllInstructors: () => void
  onToggleShowAllRates: () => void
  isMobile?: boolean
}

export default function FilterSidebar(props: Props) {
  const { isMobile = false } = props

  if (isMobile) {
    return (
      <div className="px-6 pb-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-900">Filters</h3>
          <button
            onClick={props.onClearAllCategories}
            className="text-sm text-gray-500 hover:text-gray-800"
          >
            Clear All
          </button>
        </div>

        {/* Category Filter */}
        <CategoryFilter {...props} isMobile />

        <hr className="border-gray-200 my-6" />

        {/* Instructor Filter */}
        <InstructorFilter {...props} isMobile />

        <hr className="border-gray-200 my-6" />

        {/* Rating Filter */}
        <RatingFilter {...props} isMobile />
      </div>
    )
  }

  return (
    <motion.aside
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="hidden lg:block w-full lg:w-80 bg-white rounded-xl p-6 shadow-sm h-fit"
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-gray-900">Filters</h3>
        <button
          onClick={props.onClearAllCategories}
          className="text-sm text-gray-500 hover:text-gray-800"
        >
          Clear All
        </button>
      </div>

      <hr className="border-gray-200 mb-6" />

      {/* Category Filter */}
      <CategoryFilter {...props} />

      <hr className="border-gray-200 my-6" />

      {/* Instructor Filter */}
      <InstructorFilter {...props} />

      <hr className="border-gray-200 my-6" />

      {/* Rating Filter */}
      <RatingFilter {...props} />
    </motion.aside>
  )
}
