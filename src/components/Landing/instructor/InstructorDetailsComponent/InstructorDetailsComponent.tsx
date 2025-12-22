'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { useInstructorProfile } from '@/hooks/landing/useInstructorProfile';
import { useTranslations } from 'next-intl';
import CourseGrid from '../../../shared/CourseGrid';
import InstructorLoader from '../InstructorLoader';

interface InstructorDetailsComponentProps {
  locale: string;
  instructorId: string;
}

const InstructorDetailsComponent: React.FC<InstructorDetailsComponentProps> = ({
  instructorId,
}) => {
  const t = useTranslations('common');
  const { data, isLoading, isError, error, refetch } = useInstructorProfile(instructorId);

  const [activeTab, setActiveTab] = useState('about');
  const [avatarLoading, setAvatarLoading] = useState(true);
  const [avatarError, setAvatarError] = useState(false);

  // Responsive detection without MUI
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-100">
        <InstructorLoader text="Loading Instructor..." size="large" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center px-4 bg-gray-100">
        <div className="text-center">
          <svg
            className="w-16 h-16 text-red-500 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('Error')}</h2>
          <p className="text-gray-600 mb-4">{error?.message || t('Failed to load instructor profile')}</p>
          <button
            onClick={() => refetch()}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            {t('Try Again')}
          </button>
        </div>
      </div>
    );
  }

  const instructor = data?.data?.data?.user;
  if (!instructor) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center px-4 bg-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('Instructor Not Found')}</h2>
        <p className="text-gray-600">{t('The requested instructor profile could not be found')}</p>
      </div>
    );
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  const imageVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: { scale: 1, opacity: 1, transition: { duration: 0.6, ease: 'easeOut' } },
  };

  return (
    <div className="min-h-screen px-4 md:px-6 lg:px-8 xl:px-20 bg-gray-100">
      <div className="container mx-auto py-6">
        {/* Header */}
        <motion.div
          className="mb-10 flex items-center space-x-4 group cursor-pointer"
          variants={imageVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="shrink-0 transition-opacity duration-300">
            <Image
              src="/images/Groupabout.svg"
              alt="Instructor"
              width={90}
              height={100}
              className="mt-8"
            />
          </div>
          <h2 className="mt-10 text-2xl xl:text-4xl font-semibold text-gray-900 uppercase font-montserrat group-hover:text-blue-600 transition-colors leading-[45px]">
            {t('Instructor')} <br /> {t('DETAILS')}
          </h2>
        </motion.div>

        {/* Main Content */}
        <div className="flex flex-col xl:flex-row gap-6 lg:gap-8">
          {/* Instructor Card */}
          <div className="flex-1 space-y-4 lg:space-y-6">
            {/* Profile */}
            <div
              className={`bg-white rounded-xl p-5 sm:p-7 lg:p-8 shadow-lg flex ${
                !isMobile ? 'gap-7.5' : 'flex-col'
              }`}
            >
              <motion.div
                className={`relative ${!isMobile ? 'shrink-0' : ''}`}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
              >
                <div
                  className={`${
                    isMobile ? 'w-16 h-16' : 'w-50 h-50'
                  } overflow-hidden bg-gray-200 relative rounded-xl`}
                  style={{
                    background: 'linear-gradient(135deg, #FF861E 0%, #0B51FF 100%)',
                    padding: isMobile ? '2px' : '1px',
                    borderRadius: isMobile ? '50%' : '24px',
                  }}
                >
                  <div
                    className={`w-full h-full overflow-hidden bg-white`}
                    style={{ borderRadius: isMobile ? '50%' : '23px' }}
                  >
                    {avatarLoading && instructor?.avatar && !avatarError && (
                      <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
                        <div className="w-6 h-6 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    )}
                    {instructor?.avatar && !avatarError ? (
                      <Image
                        src={instructor.avatar}
                        alt={instructor.full_name || 'No Name'}
                        width={isMobile ? 60 : 200}
                        height={isMobile ? 60 : 200}
                        className={`w-full h-full object-cover transition-opacity duration-300 ${
                          avatarLoading ? 'opacity-0' : 'opacity-100'
                        }`}
                        onLoad={() => setAvatarLoading(false)}
                        onError={() => {
                          setAvatarError(true);
                          setAvatarLoading(false);
                        }}
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full bg-blue-100 flex items-center justify-center">
                        <svg className="w-8 h-8 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

              <div className="flex-1 flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6">
                <div className="flex-1 text-center sm:text-left">
                  <div className="flex justify-between">
                    <h3 className="text-xl sm:text-2xl font-bold text-orange-500 mb-1">{instructor.full_name}</h3>
                    <div className="flex items-center space-x-1">
                      <Image src="/images/star.jpg" alt="star" width={30} height={30} />
                      <span className="text-gray-900 font-bold text-sm sm:text-base">{instructor.rate}</span>
                    </div>
                  </div>
                  <p className="mb-4 text-lg font-bold text-orange-500 line-clamp-1">{instructor.bio}</p>
                  <p className="text-gray-700 mb-4 sm:mb-6 leading-relaxed text-sm sm:text-base">
                    {instructor.description || t('No description available')}
                  </p>

                  {/* Divider replacement */}
                  <div className="border-t border-gray-200 my-4"></div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 lg:flex lg:items-center gap-4 lg:gap-8">
                    <div className="flex items-center space-x-2">
                      <Image width={20} height={20} src="/images/followers-instructor.png" alt="followers" />
                      <span className="text-gray-900 font-normal text-sm">
                        Followers <span className="font-bold ml-1">{instructor.followers_count}</span>
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Image width={20} height={20} src="/images/student-courses.svg" alt="student" />
                      <span className="text-gray-900 font-normal text-sm">
                        Students <span className="font-bold ml-1">{instructor.students_count}</span>
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Image width={20} height={20} src="/images/book.svg" alt="courses" />
                      <span className="text-gray-900 font-normal text-sm">
                        Courses <span className="font-bold ml-1">{instructor.courses_count}</span>
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Image width={20} height={20} src="/images/timer.svg" alt="hours" />
                      <span className="text-gray-900 font-normal text-sm">
                        Hours <span className="font-bold ml-1">{instructor.total_hours}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Card */}
            <motion.div
              className="bg-white rounded-xl p-5 sm:p-7 lg:p-8 shadow-lg border-2 border-orange-500"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <h3 className="text-lg sm:text-xl font-bold text-orange-500 mb-4">{t('Contact Details')}</h3>
              <div className="space-y-4">
                {/* Email */}
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <Image src="/images/book-white.svg" alt="email" width={20} height={20} />
                  </div>
                  <div>
                    <p className="text-gray-900 font-medium">{t('Email')}</p>
                    <p className="text-gray-500 text-sm">{instructor.email || t('No Email')}</p>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-gray-900 font-medium">{t('Address')}</p>
                    <p className="text-gray-500 text-sm">{instructor.address || t('No Address')}</p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <Image src="/images/call.png" alt="phone" width={20} height={20} />
                  </div>
                  <div>
                    <p className="text-gray-900 font-medium">{t('Phone')}</p>
                    <p className="text-gray-500 text-sm">{instructor.mobile || t('No Mobile')}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Tabs */}
        <motion.div className="mt-8 mb-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
          <div className="flex space-x-0 bg-gray-100 p-1 rounded-lg justify-center">
            <button
              onClick={() => setActiveTab('about')}
              className={`focus:outline-none px-20 py-3 text-sm font-medium rounded-md transition-all duration-200 ${
                activeTab === 'about' ? 'bg-orange-500 text-white' : 'bg-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('About')}
            </button>
            <button
              onClick={() => setActiveTab('courses')}
              className={`focus:outline-none px-20 py-3 text-sm font-medium rounded-md transition-all duration-200 ${
                activeTab === 'courses' ? 'bg-orange-500 text-white' : 'bg-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('Courses')}
            </button>
          </div>
        </motion.div>

        {/* Tab Content */}
        {activeTab === 'about' && (
          <motion.div className="bg-white rounded-xl p-6 sm:p-8 shadow-lg mt-16" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">{t('About Instructor')}</h2>
            <p className="text-gray-700 leading-relaxed text-sm sm:text-base lg:text-lg">{instructor.about || t('No information available about this instructor')}</p>
          </motion.div>
        )}

        {activeTab === 'courses' && (
          <motion.div className="mt-16" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
            <CourseGrid
              courses={instructor.webinars || []}
              title=""
              showTitle={false}
              initialDisplayCount={6}
              cardsPerRow={3}
              isLoading={isLoading}
              skeletonCount={6}
            />
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default InstructorDetailsComponent;
