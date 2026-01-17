'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import CourseDetailsCard from './CourseDetailsCard';
import AssessmentPopup from './AssessmentPopup';
import type { Course, Chapter } from '@/types/Course';
import { MOCK_COURSE } from './MOCK_COURSE';

interface CourseDetailsModuleProps {
  courseId: string;
}

const CourseDetailsModule = ({ courseId }: CourseDetailsModuleProps) => {
  const t = useTranslations('courseDetailsModule');
  const searchParams = useSearchParams();

  const areaIdFromUrl = Number(searchParams?.get('areaId')) || null;
  const showAssessmentFromUrl = searchParams?.get('showAssessment') === 'true';

  /** Replace with real API later */
  const course: Course = MOCK_COURSE;

  const [activeChapterId, setActiveChapterId] = useState<number | null>(areaIdFromUrl);
  const [showAssessmentPopup, setShowAssessmentPopup] = useState(showAssessmentFromUrl);

  useEffect(() => {
    if (!course.chapters.length) return;

    const isValid = course.chapters.some(
      (chapter: Chapter) => chapter.id === activeChapterId
    );

    if (!isValid) {
      setActiveChapterId(course.chapters[0].id);
    }
  }, [course.chapters, activeChapterId]);

  return (
    <div>
      <CourseDetailsCard
        courseData={course}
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
