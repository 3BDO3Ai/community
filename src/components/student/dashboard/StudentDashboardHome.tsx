"use client";

import { useRef, useState } from "react";
import { BookOpen, Activity, Trophy, Users, ChevronLeft, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useStudentAnalytics,
  useStudentCourses,
  useStudentAssignments,
} from "@/hooks/student/useStudentDashboard";
import StatCard from "@/components/student/dashboard/StatCard";
import HoursSpentChart from "@/components/student/dashboard/HoursSpentChart";
import PerformanceChart from "@/components/student/dashboard/PerformanceChart";
import StudentCourseCard from "@/components/student/courses/StudentCourseCard";
import type { AnalyticsTimeFilter } from "@/types/student/dashboard.types";

export default function StudentDashboardPage() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [timeFilter, setTimeFilter] = useState<AnalyticsTimeFilter>("month");
  const { data: analytics, isLoading: analyticsLoading } = useStudentAnalytics(timeFilter);
  const { data: coursesData, isLoading: coursesLoading } = useStudentCourses();
  const { data: assignmentsData } = useStudentAssignments();

  const courses = coursesData?.courses ?? [];
  const hours = analytics?.hours_spent_chart ?? [];
  const assignmentVelocity = analytics?.assignments_chart ?? [];

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = 320;
    scrollRef.current.scrollBy({
      left: dir === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  return (
    <div className="space-y-10">
      <h2 className="font-montserrat font-bold text-[28px] text-[#0d0d0d] leading-[1.5]">
        Dashboard
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={BookOpen}
          value={analytics?.enrolled_courses_count ?? 0}
          label="Enrolled Courses"
          iconBgColor="#fff0e5"
          iconColor="#ff7f24"
          isLoading={analyticsLoading && !analytics}
        />
        <StatCard
          icon={Activity}
          value={analytics?.active_courses_count ?? 0}
          label="Active Courses"
          iconBgColor="#e5ebff"
          iconColor="#0027b2"
          isLoading={analyticsLoading && !analytics}
        />
        <StatCard
          icon={Trophy}
          value={analytics?.completed_courses_count ?? 0}
          label="Completed Courses"
          iconBgColor="#d7ffeb"
          iconColor="#11a75c"
          isLoading={analyticsLoading && !analytics}
        />
        <StatCard
          icon={Users}
          value={analytics?.course_instructors_count ?? 0}
          label="Course Instructors"
          iconBgColor="#f2f2f2"
          iconColor="#666"
          isLoading={analyticsLoading && !analytics}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 auto-rows-fr">
        <div className="lg:col-span-1">
          <HoursSpentChart data={hours} />
        </div>
        <div className="lg:col-span-2">
          <PerformanceChart 
            data={assignmentVelocity}
            timeFilter={timeFilter}
            onTimeFilterChange={setTimeFilter}
            isLoading={analyticsLoading}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-montserrat font-bold text-[28px] text-[#0d0d0d] leading-[1.5]">
            My Courses
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => scroll("left")}
              className="size-10 rounded-full border border-[#e6e6e6] flex items-center justify-center hover:bg-[#f5f7fa] transition-colors"
            >
              <ChevronLeft className="size-5 text-[#666]" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="size-10 rounded-full bg-[#ff7f24] flex items-center justify-center hover:bg-[#e66d15] transition-colors"
            >
              <ChevronRight className="size-5 text-white" />
            </button>
          </div>
        </div>

        {coursesLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-[300px] rounded-xl" />
            ))}
          </div>
        ) : courses.length > 0 ? (
          <div
            ref={scrollRef}
            className="flex gap-4 overflow-x-auto scrollbar-none pb-2 -mx-2 px-2"
          >
            {courses.map((course) => (
              <div key={course.id} className="min-w-[302px] max-w-[302px] shrink-0">
                <StudentCourseCard course={course} />
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-[#e6e6e6] p-12 text-center">
            <BookOpen className="size-12 mx-auto text-[#ccc] mb-4" />
            <p className="font-montserrat text-base text-[#666]">
              No courses enrolled yet. Browse courses to get started!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
