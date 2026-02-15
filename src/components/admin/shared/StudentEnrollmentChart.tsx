"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { StudentsResponse } from "@/types/admin/dashboard.types";
import { ArrowUp, Calendar } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StudentEnrollmentChartProps {
  data: StudentsResponse;
  period?: string;
  onPeriodChange?: (period: string) => void;
}

export function StudentEnrollmentChart({ data, period: externalPeriod, onPeriodChange }: StudentEnrollmentChartProps) {
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const [internalPeriod, setInternalPeriod] = useState("week");
  const period = externalPeriod || internalPeriod;
  
  // Bidirectional mapping between display and API values
  const apiToDisplay: Record<string, string> = {
    daily: 'day',
    weekly: 'week',
    monthly: 'month',
    yearly: 'year'
  };

  const displayToApi: Record<string, string> = {
    day: 'daily',
    week: 'weekly',
    month: 'monthly',
    year: 'yearly'
  };
  
  const handlePeriodChange = (value: string) => {
    setInternalPeriod(value);
    onPeriodChange?.(displayToApi[value] || value);
  };
  
  // Convert API period to display value for the select component
  const displayPeriod = apiToDisplay[period] || period;
  
  const [hoveredCourse, setHoveredCourse] = useState<{
    title: string;
    students: number;
    courses: number;
    x: number;
    y: number;
  } | null>(null);

  // Transform API data into chart format - Group by course
  const chartData = useMemo(() => {
    if (!data?.students || data.students.length === 0) {
      return [];
    }

    // Get unique courses from all students (no date filtering)
    const courseMap = new Map<
      string,
      { students: number; courseId: number; fullTitle: string }
    >();

    data.students.forEach((student) => {
      if (!student.courses || student.courses.length === 0) return;
      
      student.courses.forEach((course) => {
        const key = course.title;
        if (courseMap.has(key)) {
          courseMap.get(key)!.students += 1;
        } else {
          courseMap.set(key, {
            students: 1,
            courseId: course.id,
            fullTitle: course.title,
          });
        }
      });
    });


    // Convert to array and limit to 5 top courses
    const result = Array.from(courseMap.entries())
      .map(([title, info]) => ({
        category: title.length > 10 ? title.substring(0, 10) + "..." : title,
        fullTitle: info.fullTitle,
        students_enrolled: info.students,
        courses_count: 1, // Each entry represents one course
      }))
      .sort((a, b) => b.students_enrolled - a.students_enrolled)
      .slice(0, 5);

    return result;
  }, [data]);

  const total = data?.summary?.total_enrollments || 0;
  
  // Calculate change percentage based on recent enrollments
  const changePercentage = useMemo(() => {
    if (!data?.students || data.students.length === 0) return 0;
    
    // Get enrollments from last 7 days
    const now = Date.now() / 1000; // Convert to seconds
    const sevenDaysAgo = now - (7 * 24 * 60 * 60);
    
    const recentEnrollments = data.students.filter(
      student => parseInt(student.last_enrollment) >= sevenDaysAgo
    ).length;
    
    const olderEnrollments = data.students.length - recentEnrollments;
    
    if (olderEnrollments === 0) return 100;
    
    return parseFloat(((recentEnrollments / olderEnrollments) * 100).toFixed(1));
  }, [data]);
  
  const lastUpdated = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  // Calculate max value for scaling
  const maxValue = Math.max(
    ...chartData.flatMap((d) => [d.students_enrolled, d.courses_count])
  );
  const yAxisMax = maxValue > 0 ? Math.ceil(maxValue / 100) * 100 : 500;
  const ySteps = [
    yAxisMax,
    (yAxisMax * 4) / 5,
    (yAxisMax * 3) / 5,
    (yAxisMax * 2) / 5,
    yAxisMax / 5,
    0,
  ];

  return (
    <div className="bg-white border border-[#f5f5f5] rounded-2xl shadow-[0px_2px_4px_-1px_rgba(13,13,18,0.06)] overflow-hidden">
      {/* Header */}
      <div className="border-b border-[#f2f2f2] flex flex-col sm:flex-row items-start sm:items-center justify-between px-3 sm:px-5 py-3 sm:py-0 gap-2 sm:gap-0 sm:h-16">
        <h3 className="text-lg sm:text-xl font-semibold leading-[26px] text-[#0d0d0d] font-montserrat">
          {t("studentEnrollment")}
        </h3>
        <Select value={displayPeriod} onValueChange={handlePeriodChange}>
          <SelectTrigger className="w-full sm:w-[160px] h-[42px] border-[#dfe1e7] hover:border-[#FF7F24] transition-colors rounded-lg bg-white shadow-sm font-inter-tight">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#666d80]" />
              <SelectValue className="font-medium text-[#0d0d12]" />
            </div>
          </SelectTrigger>
          <SelectContent 
            className="w-[160px] rounded-xl border-[#dfe1e7] shadow-lg bg-white p-1"
            align="end"
          >
            <SelectItem 
              value="day" 
              className="rounded-lg cursor-pointer font-inter-tight font-medium text-[#0d0d12] hover:bg-[#f6f8fa] focus:bg-[#f6f8fa] data-[state=checked]:bg-[#fff4ea] data-[state=checked]:text-[#FF7F24] py-2.5 px-3 my-0.5"
            >
              {t("day")}
            </SelectItem>
            <SelectItem 
              value="week" 
              className="rounded-lg cursor-pointer font-inter-tight font-medium text-[#0d0d12] hover:bg-[#f6f8fa] focus:bg-[#f6f8fa] data-[state=checked]:bg-[#fff4ea] data-[state=checked]:text-[#FF7F24] py-2.5 px-3 my-0.5"
            >
              {t("week")}
            </SelectItem>
            <SelectItem 
              value="month" 
              className="rounded-lg cursor-pointer font-inter-tight font-medium text-[#0d0d12] hover:bg-[#f6f8fa] focus:bg-[#f6f8fa] data-[state=checked]:bg-[#fff4ea] data-[state=checked]:text-[#FF7F24] py-2.5 px-3 my-0.5"
            >
              {t("month")}
            </SelectItem>
            <SelectItem 
              value="year" 
              className="rounded-lg cursor-pointer font-inter-tight font-medium text-[#0d0d12] hover:bg-[#f6f8fa] focus:bg-[#f6f8fa] data-[state=checked]:bg-[#fff4ea] data-[state=checked]:text-[#FF7F24] py-2.5 px-3 my-0.5"
            >
              {t("year")}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats */}
      <div className="flex flex-col gap-2 px-3 sm:px-5 py-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
          <p className="text-xl sm:text-2xl font-semibold leading-[1.5] text-[#0d0d0d] font-montserrat">
            {total}
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-1.5">
            <div className="flex items-center gap-0.5">
              <ArrowUp className="w-3.5 h-3.5 text-[#1a8924]" />
              <p className="text-xs sm:text-sm font-semibold leading-[1.25] text-[#1a8924] font-montserrat">
                {changePercentage}%
              </p>
            </div>
            <p className="text-xs sm:text-sm font-normal leading-[1.25] text-[#666] tracking-[-0.28px] font-montserrat">
              {tCommon("lastUpdated")}: {lastUpdated}
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-col sm:flex-row items-start sm:items-baseline gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-sm bg-[#FF7F24]" />
            <p className="text-xs sm:text-sm font-medium leading-[1.25] text-[#666] font-montserrat">
              {t("studentsEnrolled")}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-sm bg-[#0027b2]" />
            <p className="text-xs sm:text-sm font-medium leading-[1.25] text-[#666] font-montserrat">
              {t("numberOfCourses")}
            </p>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="flex flex-col h-[250px] sm:h-[316px] px-2 sm:px-5 pb-3 sm:pb-5 relative">
        {chartData.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p className="text-xs sm:text-sm">{t("noEnrollmentData")}</p>
          </div>
        ) : (
          <div className="flex flex-col h-[220px] sm:h-[277px] items-end justify-between relative">
            {/* Y-Axis Grid Lines */}
            {ySteps.map((value, index) => (
              <div key={index} className="flex items-center gap-10 w-full">
                <p className="text-sm font-inter text-[#999] text-right tracking-[0.28px] w-8">
                  {value}
                </p>
                <div className="flex-1 h-0 border-b border-[#e5e5e5]" />
              </div>
            ))}

            {/* Bars */}
            <div className="absolute left-[72px] top-2.5 flex items-center gap-4 h-[286px]">
              {chartData.map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-2 h-full items-center w-[77px] relative"
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const barHeight = Math.max(
                      (item.students_enrolled / yAxisMax) * 100,
                      (item.courses_count / yAxisMax) * 100
                    );
                    const chartHeight = 286; // h-[286px]
                    const topPosition = rect.top + (chartHeight * (100 - barHeight)) / 100;
                    
                    setHoveredCourse({
                      title: item.fullTitle,
                      students: item.students_enrolled,
                      courses: item.courses_count,
                      x: rect.left + rect.width / 2,
                      y: topPosition,
                    });
                  }}
                  onMouseLeave={() => setHoveredCourse(null)}
                >
                  {/* Bar Container */}
                  <div className="flex flex-1 gap-2 items-end justify-center w-[30px] cursor-pointer">
                    {/* Students Bar */}
                    <div
                      className="bg-[#FF7F24] rounded-lg flex-1 transition-opacity hover:opacity-80"
                      style={{
                        height: `${(item.students_enrolled / yAxisMax) * 100}%`,
                      }}
                    />
                    {/* Courses Bar */}
                    <div
                      className="bg-[#0027b2] rounded-lg flex-1 transition-opacity hover:opacity-80"
                      style={{
                        height: `${(item.courses_count / yAxisMax) * 100}%`,
                      }}
                    />
                  </div>
                  {/* Category Label */}
                  <p className="text-sm font-inter text-[#999] text-center tracking-[0.28px] text-ellipsis overflow-hidden whitespace-nowrap w-full">
                    {item.category}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hover Tooltip */}
        {hoveredCourse && (
          <div
            className="fixed z-[10000] pointer-events-none"
            style={{
              left: `${hoveredCourse.x}px`,
              top: `${hoveredCourse.y}px`,
              transform: "translate(-50%, -100%)",
            }}
          >
            <div className="bg-white rounded-lg shadow-lg border border-[#e5e5e5] px-4 py-3 min-w-[200px]">
              <h4 className="font-semibold text-[15px] text-[#0d0d0d] mb-2 font-montserrat">
                {hoveredCourse.title}
              </h4>
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-[#666] font-montserrat">
                    {t("studentsEnrolled")}
                  </span>
                  <span className="text-sm font-semibold text-[#FF7F24] font-montserrat">
                    {hoveredCourse.students}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-[#666] font-montserrat">
                    {t("numberOfCourses")}
                  </span>
                  <span className="text-sm font-semibold text-[#0027b2] font-montserrat">
                    {hoveredCourse.courses}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
