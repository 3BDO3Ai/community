'use client'

import { motion } from 'framer-motion'
import CategoryCard from '../../../components/Landing/courses/CategoryCard'
import Link from 'next/link'
import { FaArrowRight } from 'react-icons/fa'

interface Props {
  categories: any[]
  title?: string
}

export default function CategoryCoursesSection({
  categories,
  title = 'Explore Delveng',
}: Props) {
  const validCategories = categories.filter(
    (cat) => cat.courses?.length > 0
  )
console.log("validCategories:", validCategories)
  return (
    <motion.section
      className="py-12 max-w-400 mx-auto px-4 md:px-10"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      {/* Title */}
      <h2 className="text-center text-3xl sm:text-4xl xl:text-5xl font-bold mb-12">
        <span className="text-black">Explore </span>
        <span className="text-primary">Delveng</span>
      </h2>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {validCategories.slice(0, 4).map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>

      {/* Browse All */}
      <div className="flex justify-center items-center gap-2 mt-10 text-gray-600">
        <p>We have more category & subcategory.</p>
        <Link
          href="/en/courses"
          className="flex items-center gap-1 text-primary"
        >
          Browse All <FaArrowRight />
        </Link>
      </div>
    </motion.section>
  )
}
