'use client'

import { motion } from 'framer-motion'

interface FilterSectionProps {
  title?: string
  showToggle?: boolean
  expanded?: boolean
  onToggle?: () => void
  children: React.ReactNode
}

export function FilterSection({
  title,
  showToggle,
  expanded,
  onToggle,
  children,
}: FilterSectionProps) {
  return (
    <div className="space-y-4">
      {title && <h4 className="font-semibold text-gray-900">{title}</h4>}

      <motion.div layout className="space-y-2">
        {children}
      </motion.div>

      {showToggle && onToggle && (
        <button
          onClick={onToggle}
          className="text-sm text-gray-700 hover:text-gray-900"
        >
          {expanded ? 'Show Less' : 'Show More'}
        </button>
      )}

      <hr className="border-gray-200" />
    </div>
  )
}
