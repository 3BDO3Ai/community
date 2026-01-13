'use client';

import { motion } from 'framer-motion';
import { BestSellingCourse } from '@/types/BestSellingCourse';
import CourseCardImage from './CourseCardImage';
import CourseCardFooter from './CourseCardFooter';
import { useTranslations } from 'next-intl';

interface CourseCardProps {
  course: BestSellingCourse | Partial<BestSellingCourse>;
  index?: number;
  isLoading?: boolean;
}

export default function CourseCard({
  course,
  index = 0,
  isLoading = false,
}: CourseCardProps) {
  const t = useTranslations('bestsellingCourses');

  if (isLoading) {
    return (
      <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 h-full animate-pulse">
        <div className="flex gap-4">
          <div className="w-20 h-20 bg-gray-200 rounded-lg" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-3 bg-gray-200 rounded" />
          <div className="h-3 bg-gray-200 rounded w-5/6" />
        </div>
      </div>
    );
  }

  return (
    <motion.article
      className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 h-full hover:shadow-md transition"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      viewport={{ once: true }}
    >
      {/* Header */}
      <div className="flex gap-4">
        <CourseCardImage course={course as BestSellingCourse} />

        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold truncate">
            {course.title}
          </h3>

          <div className="flex justify-between mt-2">
            <span className="text-sm flex items-center gap-1">
              <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg> {course.rate}
            </span>
            <span className="text-sm font-semibold text-primary">
              {course.price_string}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="mt-4 text-sm text-gray-500 line-clamp-3">
        {course.description || t('noDescription')}
      </p>

      {/* Footer */}
      <CourseCardFooter course={course as BestSellingCourse} />
    </motion.article>
  );
}
