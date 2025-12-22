'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { InstructorAvatar } from './InstructorAvatar'
import { InstructorStats } from './InstructorStats'
import { InstructorBadges } from './InstructorBadges'

export default function InstructorCard({
  instructor,
  locale = 'en',
}: any) {
  return (
    <Link href={`/${locale}/instructor/${instructor.id}`}>
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="bg-white rounded-xl p-4 border border-white transition shadow-sm hover:border-orange-400"
      >
        <div className="flex gap-4">
          <InstructorAvatar
            src={instructor.avatar}
            alt={instructor.full_name}
          />

          <div className="flex-1">
            <h3 className="text-xl font-bold text-orange-500">
              {instructor.full_name}
            </h3>
            <p className="text-orange-400 font-semibold line-clamp-1">
              {instructor.bio}
            </p>

            <p className="text-gray-600 text-sm mt-2 line-clamp-2">
              {instructor.description}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <InstructorStats instructor={instructor} />
          <InstructorBadges badges={instructor.badges} />
        </div>
      </motion.div>
    </Link>
  )
}
