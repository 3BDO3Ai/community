"use client";

import Image from "next/image";
import { Star, BookOpen, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useStudentCourses } from "@/hooks/student/useStudentDashboard";

export default function InstructorsView() {
  const { data, isLoading } = useStudentCourses(1);
  const courses: any[] = data?.courses ?? [];

  const instructorMap = new Map<string, any>();
  courses.forEach((course: any) => {
    // Extract instructor info from the teacher object in the API response
    const teacher = course.teacher;
    const instructorName = teacher?.name || "Instructor";
    const instructorAvatar = teacher?.image || "/images/icons/default-avatar.png";
    
    if (instructorName && !instructorMap.has(instructorName)) {
      instructorMap.set(instructorName, {
        id: instructorName,
        name: instructorName,
        avatar: instructorAvatar,
        title: "Course Instructor",
        rating: course.rating ?? 4.5,
        courses_count: 1,
        students_count: course.students_count ?? 0,
      });
    } else if (instructorName) {
      const existing = instructorMap.get(instructorName);
      existing.courses_count += 1;
    }
  });

  const instructors = Array.from(instructorMap.values());

  if (isLoading) return <InstructorsSkeleton />;

  if (instructors.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Users className="size-16 text-[#e6e6e6]" />
        <h3 className="font-montserrat font-semibold text-lg text-[#666] mt-4">
          No instructors yet
        </h3>
        <p className="font-montserrat text-sm text-[#999] mt-1">
          Enroll in courses to see your instructors here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="font-montserrat font-bold text-2xl text-[#0d0d0d]">
        My Instructors
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {instructors.map((instructor, i) => (
          <InstructorCard key={instructor.id ?? i} instructor={instructor} />
        ))}
      </div>
    </div>
  );
}

function InstructorCard({ instructor }: { instructor: any }) {
  return (
    <div className="bg-white rounded-2xl border border-[#f0f0f0] p-6 text-center hover:shadow-lg transition-shadow">
      <div className="relative w-20 h-20 mx-auto rounded-full overflow-hidden bg-[#f0f0f0] ring-4 ring-[#E5EBFF]">
        <Image
          src={instructor.avatar}
          alt={instructor.name}
          fill
          className="object-cover"
        />
      </div>

      <h3 className="font-montserrat font-semibold text-base text-[#0d0d0d] mt-4 line-clamp-1">
        {instructor.name}
      </h3>
      <p className="font-montserrat text-xs text-[#999] mt-0.5 line-clamp-1">
        {instructor.title}
      </p>

      <div className="flex items-center justify-center gap-1 mt-3">
        <Star className="size-4 text-[#FFB800] fill-[#FFB800]" />
        <span className="font-montserrat text-sm font-semibold text-[#0d0d0d]">
          {instructor.rating}
        </span>
      </div>

      <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t border-[#f5f5f5]">
        <div className="flex items-center gap-1.5 text-[#666]">
          <BookOpen className="size-3.5" />
          <span className="font-montserrat text-xs">
            {instructor.courses_count} Courses
          </span>
        </div>
        {instructor.students_count > 0 && (
          <div className="flex items-center gap-1.5 text-[#666]">
            <Users className="size-3.5" />
            <span className="font-montserrat text-xs">
              {instructor.students_count} Students
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function InstructorsSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-40" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-[#f0f0f0] p-6 flex flex-col items-center"
          >
            <Skeleton className="w-20 h-20 rounded-full" />
            <Skeleton className="h-5 w-32 mt-4" />
            <Skeleton className="h-3 w-24 mt-2" />
            <Skeleton className="h-4 w-16 mt-3" />
            <Skeleton className="h-px w-full mt-4" />
            <Skeleton className="h-4 w-28 mt-4" />
          </div>
        ))}
      </div>
    </div>
  );
}
