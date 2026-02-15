"use client";

import { CoursePerformance } from "@/types/admin/dashboard.types";
import { useTranslations } from "next-intl";

interface TopPerformingCoursesProps {
  courses: CoursePerformance[];
}

export function TopPerformingCourses({ courses }: TopPerformingCoursesProps) {
  const t = useTranslations("adminInstructorShell.dashboard-content");
  // Take only top 5 courses
  const topCourses = courses.slice(0, 5);
  
  // Find max sales for scaling progress bars
  const maxSales = Math.max(...topCourses.map(c => c.sales_count), 1);

  return (
    <div className="bg-white rounded-lg md:rounded-xl p-3 sm:p-4 md:p-5 flex flex-col gap-2 sm:gap-3 md:gap-4 h-full">
      {/* Heading */}
      <div className="flex items-center justify-between mb-1 sm:mb-2">
        <h3 className="text-sm sm:text-base md:text-lg font-semibold text-[#0d0d0d]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          {t("topPerformingCoursesTitle")}
        </h3>
      </div>

      {/* Courses List */}
      <div className="border border-[#e2e0db] rounded-lg overflow-hidden flex-1 flex flex-col">
        {/* Table Header - Hidden on mobile */}
        <div className="hidden sm:flex bg-[#f2f2f2] items-center justify-center px-3 md:px-4 py-2.5 md:py-3 h-9 md:h-11">
          <div className="flex-1 font-semibold text-xs sm:text-sm leading-tight text-[#0d0d0d]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {t("course")}
          </div>
          <div className="w-16 sm:w-20 font-medium text-xs sm:text-sm leading-tight text-[#0d0d0d] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {t("sales")}
          </div>
        </div>

        {/* Course Items */}
        <div className="flex-1 overflow-y-auto">
          {topCourses.length > 0 ? (
            topCourses.map((course, index) => (
              <div key={course.id} className="last:border-0">
                <div className="flex flex-col gap-2 sm:gap-2.5 px-3 md:px-4 py-2.5 sm:py-3">
                  {/* Course Info */}
                  <div className="flex items-start sm:items-center justify-between gap-2 text-xs sm:text-sm leading-tight text-[#666]" style={{ fontFamily: 'Roboto, sans-serif' }}>
                    <p className="flex-1 truncate">{course.title}</p>
                    <p className="w-12 sm:w-14 text-right flex-shrink-0 font-semibold text-[#0d0d0d]">{course.sales_count}</p>
                  </div>

                  {/* Progress Bar */}
                  <div className="relative h-1.5 sm:h-2 w-full">
                    <div className="absolute inset-0 bg-[#ff7f24] opacity-15 rounded-full" />
                    <div
                      className="absolute inset-y-0 left-0 bg-[#ff7f24] rounded-full transition-all duration-300"
                      style={{
                        width: `${(course.sales_count / maxSales) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Divider */}
                {index < topCourses.length - 1 && (
                  <div className="bg-[#f1f2f8] h-px" />
                )}
              </div>
            ))
          ) : (
            <div className="flex items-center justify-center h-full py-6 text-center">
              <p className="text-xs sm:text-sm text-gray-500" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                {t("noCourseData")}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
