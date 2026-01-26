'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import CourseDetailsCard from './CourseDetailsCard';
import AssessmentPopup from './AssessmentPopup';
import type { Chapter } from '@/types/Course';
import { useCourseDetails } from "@/hooks/landing/useCourseDetails";
import {MOCK_COURSE} from "./Mockup"
interface CourseDetailsModuleProps {
  courseId: string;
}

const CourseDetailsModule = ({ courseId }: CourseDetailsModuleProps) => {
  const t = useTranslations('courseDetailsModule');
  const searchParams = useSearchParams();

  const areaIdFromUrl = Number(searchParams?.get('areaId')) || null;
  const showAssessmentFromUrl = searchParams?.get('showAssessment') === 'true';

  const { data: course, isLoading, isError } = useCourseDetails(courseId);
console.log(course)
  const [activeChapterId, setActiveChapterId] = useState<number | null>(areaIdFromUrl);
  const [showAssessmentPopup, setShowAssessmentPopup] = useState(showAssessmentFromUrl);

  useEffect(() => {
    if (course?.chapters?.length) {
      if (activeChapterId === null) {
          setActiveChapterId(course.chapters[0].id);
      } else {
        const isValid = course.chapters.some(
          (chapter: Chapter) => chapter.id === activeChapterId
        );
        if (!isValid) {
          setActiveChapterId(course.chapters[0].id);
        }
      }
    }
  }, [course, activeChapterId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!course) {
    return <div className="flex items-center justify-center min-h-screen">{t('courseNotFound')}</div>; // Or some error state
  }

  return (
    <div>
      <CourseDetailsCard
        courseData={MOCK_COURSE}
        courseId={courseId}
        activeChapterId={activeChapterId}
        onChapterChange={setActiveChapterId}
      />

      <AssessmentPopup
        isOpen={showAssessmentPopup}
        onClose={() => setShowAssessmentPopup(false)}
      />
    </div>
  );
};

export default CourseDetailsModule;
