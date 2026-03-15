'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import CourseDetailsCard from './CourseDetailsCard';
import AssessmentPopup from './AssessmentPopup';
import type { Chapter } from '@/types/Course';
import { useCourseDetails } from "@/hooks/landing/useCourseDetails";
interface CourseDetailsModuleProps {
  courseId: string;
}

const CourseDetailsModule = ({ courseId }: CourseDetailsModuleProps) => {
  const t = useTranslations('courseDetailsModule');
  const searchParams = useSearchParams();

  const areaIdFromUrl = Number(searchParams?.get('areaId')) || null;
  const showAssessmentFromUrl = searchParams?.get('showAssessment') === 'true';

  const { data: course, isLoading } = useCourseDetails(courseId);
  const [activeChapterId, setActiveChapterId] = useState<number | null>(areaIdFromUrl);
  const [showAssessmentPopup, setShowAssessmentPopup] = useState(showAssessmentFromUrl);

  const resolveInitialChapterId = () => {
    if (!course?.chapters?.length) return null;

    if (areaIdFromUrl !== null) {
      const byUrl = course.chapters.find((chapter: Chapter) => chapter.id === areaIdFromUrl);
      if (byUrl) return byUrl.id;
    }

    if (course.current_topic != null) {
      const byCurrentTopic = course.chapters.find((chapter: Chapter) => chapter.id === course.current_topic);
      if (byCurrentTopic) return byCurrentTopic.id;
    }

    return course.chapters[0].id;
  };

  useEffect(() => {
    if (!course?.chapters?.length) return;

    const resolved = resolveInitialChapterId();
    if (resolved === null) return;

    setActiveChapterId((prev) => {
      // Respect explicit URL topic selection whenever it exists.
      if (areaIdFromUrl !== null) return resolved;

      // Otherwise initialize once and keep user's manual topic switches.
      return prev ?? resolved;
    });
  }, [course, areaIdFromUrl]);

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
        courseData={course}
        courseId={courseId}
        activeChapterId={activeChapterId}
        onChapterChange={setActiveChapterId}
        activeTaskId={course.current_task?.id ?? null}
      />

      <AssessmentPopup
        isOpen={showAssessmentPopup}
        onClose={() => setShowAssessmentPopup(false)}
      />
    </div>
  );
};

export default CourseDetailsModule;
