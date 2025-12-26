import React from 'react';
import CourseCard from './CourseCard';
import type { Course } from '@/types/coursesPageInterfaces';

interface CourseListProps {
  courses: Course[];
  onStartLearning?: (courseId: number) => void;
  onBuyChapter?: (chapterId: number) => void;
}

const CourseList: React.FC<CourseListProps> = ({ 
  courses, 
  onStartLearning,
  onBuyChapter 
}) => {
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
