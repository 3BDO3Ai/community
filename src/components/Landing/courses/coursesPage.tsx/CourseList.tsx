import React from 'react';
import CourseCard from './CourseCard';
import { Spinner } from '@/components/ui/Spinner';
import type { Course } from '@/types/coursesPageInterfaces';

interface CourseListProps {
  courses: Course[];
  isLoading?: boolean;
  onStartLearning?: (courseId: number) => void;
  onBuyChapter?: (chapterId: number) => void;
}

const CourseList: React.FC<CourseListProps> = ({ 
  courses, 
  isLoading ,
  onStartLearning,
  onBuyChapter 
}) => {
  // Check loading state FIRST before checking courses length
  console.log("isLoading", isLoading)
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="size-8 text-primary" />
          <p className="text-muted-foreground text-sm">Loading courses...</p>
        </div>
      </div>
    );
  }

  // Only check for empty courses AFTER we know we're not loading
  if (courses.length === 0) {
    return (
      <div className="flex items-center justify-center py-16">
        <p className="text-muted-foreground">No courses available</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {courses.map((course) => (
        <CourseCard
          key={course.id}
          course={course}
          onStartLearning={onStartLearning}
          onBuyChapter={onBuyChapter}
        />
      ))}
    </div>
  );
};

export default CourseList;