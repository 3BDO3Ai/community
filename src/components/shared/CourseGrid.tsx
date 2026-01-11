'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import CourseCard from '../Landing/best-selling/CourseCard';
import { useTranslations } from 'next-intl';

interface Course {
  id: number;
  title: string;
  category?: string;
  image?: string;
  students_count?: number;
  price_string?: string;
  rate?: number;
  reviews_count?: number;
  link?: string;
  duration?: number;
  teacher?: unknown;
  [key: string]: unknown;
}

interface CourseGridProps {
  courses: Course[];
  title?: string;
  showTitle?: boolean;
  initialDisplayCount?: number;
  cardsPerRow?: number;
  isLoading?: boolean;
  skeletonCount?: number;
}

const CourseGrid: React.FC<CourseGridProps> = ({
  courses,
  title,
  showTitle = true,
  initialDisplayCount = 6,
  cardsPerRow = 3,
  isLoading = false,
  skeletonCount = 6,
}) => {
  const t = useTranslations('courseGrid');
  const [showAll, setShowAll] = useState(false);

  // Use provided title or default translation
  const displayTitle = title || t('title');

  // Calculate grid columns based on cardsPerRow
  const getGridCols = () => {
    switch (cardsPerRow) {
      case 1:
        return 'grid-cols-1';
      case 2:
        return 'grid-cols-1 md:grid-cols-2';
      case 3:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
      case 4:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
      default:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
    }
  };

  // Show loading skeleton
  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Title skeleton */}
        {showTitle && (
          <div className="bg-white rounded-xl p-6 sm:p-8 shadow-lg">
            <div className="h-8 w-48 bg-gray-200 rounded animate-pulse"></div>
          </div>
        )}

        {/* Course Grid Skeleton */}
        <div className={`grid ${getGridCols()} gap-6`}>
          {Array.from({ length: skeletonCount }).map((_, index) => (
            <CourseCard key={index} course={{} as any} isLoading={true} />
          ))}
        </div>
      </div>
    );
  }

  if (!courses || courses.length === 0) {
    return (
      <div className="text-center py-8">
        <svg
          className="w-16 h-16 text-gray-400 mx-auto mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
        <p className="text-gray-500 text-lg">{t('noCoursesAvailable')}</p>
        <p className="text-gray-400 text-sm mt-2">{t('noCoursesPublished')}</p>
      </div>
    );
  }

  const displayedCourses = showAll ? courses : courses.slice(0, initialDisplayCount);
  const hasMoreCourses = courses.length > initialDisplayCount;

  return (
    <div className="space-y-6">
      {/* Title */}
      {showTitle && (
        <motion.div
          className="bg-white rounded-xl p-6 sm:p-8 shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{displayTitle}</h2>
        </motion.div>
      )}

      {/* Course Grid */}
      <motion.div
        className={`grid ${getGridCols()} gap-6`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        {displayedCourses?.map((course, index) => (
          <motion.div
            key={course?.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <CourseCard course={course as any} />
          </motion.div>
        ))}
      </motion.div>

      {/* See More/Less Button */}
      {hasMoreCourses && (
        <motion.div
          className="bg-white rounded-xl p-6 sm:p-8 shadow-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="flex justify-center">
            <motion.button
              onClick={() => setShowAll(!showAll)}
              className="px-8 py-3 bg-[#f97e23] text-white font-medium rounded-lg hover:bg-orange-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {showAll ? t('showLess') : t('seeMore')}
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default CourseGrid;
