'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import CourseCard from '@/components/Landing/best-selling/CourseCard';

export default function BestsellingCoursesSection({ courses }: { courses: any[] }) {
  const t = useTranslations('bestsellingCourses');
 
 
  return (
    <motion.section
      className="max-w-350 mx-auto px-4 sm:px-6 lg:px-20 py-16"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      {/* Header */}
      <div className="flex items-center justify-center gap-3 mb-12">
        <h2 className="text-2xl sm:text-3xl lg:text-5xl font-bold">
          {t('title')}
        </h2>
        <Image src="/images/best-selling.png" alt="star" width={32} height={32} />
      </div>

      {/* Grid */}
      {courses?.length && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {courses.map((course, index) => (
            <CourseCard key={course.id} course={course} index={index} />
          ))}
        </div>
      )}
    </motion.section>
  );
}
