"use client";

import { cn } from "@/lib/utils";
import { RefreshCw, ArrowUp } from "lucide-react";

interface EnrollmentData {
  category: string;
  students: number;
  courses: number;
}

interface EnrollmentChartProps {
  data: EnrollmentData[];
  totalEnrolled: number;
  changePercentage: number;
  lastUpdated: string;
  className?: string;
}

export function EnrollmentChart({
  data,
  totalEnrolled,
  changePercentage,
  lastUpdated,
  className,
}: EnrollmentChartProps) {
  const maxValue = Math.max(...data.map((d) => Math.max(d.students, d.courses)));
  const chartHeight = 220;

  const getBarHeight = (value: number) => {
    return (value / maxValue) * chartHeight;
  };

  return (
    <div
      className={cn(
        "bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <h3 className="text-xl font-semibold text-gray-900">
          Student Enrollment
        </h3>
        <div className="flex items-center gap-2">
          <button className="px-5 py-3 border border-gray-800 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors flex items-center gap-2">
            <span>View Report</span>
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
          <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <RefreshCw className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-semibold text-gray-900">
            {totalEnrolled}
          </span>
          <div className="flex items-center gap-1 text-green-600">
            <ArrowUp className="w-3.5 h-3.5" />
            <span className="text-sm font-semibold">{changePercentage}%</span>
          </div>
          <span className="text-sm text-gray-500">
            Last updated: {lastUpdated}
          </span>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 mt-2">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-sm bg-[#FF7F24]" />
            <span className="text-sm font-medium text-gray-600">
              Students Enrolled
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-sm bg-primary" />
            <span className="text-sm font-medium text-gray-600">
              Number of Courses
            </span>
          </div>
        </div>
      </div>

      {/* Chart Container */}
      <div className="px-5 pb-5">
        <div className="flex items-end justify-between gap-4">
          {/* Y-Axis Labels */}
          <div className="flex flex-col justify-between h-[220px] pr-2 text-right text-sm text-gray-400">
            <span>500</span>
            <span>400</span>
            <span>300</span>
            <span>200</span>
            <span>100</span>
            <span>0</span>
          </div>

          {/* Bars */}
          <div className="flex-1 flex items-end justify-between gap-4 h-[260px] border-l border-b border-gray-200 relative">
            {/* Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="w-full h-px bg-gray-100"
                  style={{ marginTop: i === 0 ? 0 : undefined }}
                />
              ))}
            </div>

            {/* Bar Groups */}
            <div className="flex-1 flex items-end justify-around pb-8 relative z-10">
              {data.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center gap-2 w-[80px]"
                >
                  <div className="flex items-end gap-2">
                    {/* Students Bar */}
                    <div
                      className="w-3 bg-[#0027b2] rounded-lg transition-all duration-500"
                      style={{ height: `${getBarHeight(item.students)}px` }}
                    />
                    {/* Courses Bar */}
                    <div
                      className="w-3 bg-primary rounded-lg transition-all duration-500"
                      style={{ height: `${getBarHeight(item.courses)}px` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 truncate max-w-full text-center">
                    {item.category}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
