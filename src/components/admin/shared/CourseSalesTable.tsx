"use client";

import { cn } from "@/lib/utils";

interface CoursePerformanceItem {
  id: number;
  title: string;
  sales: number;
  maxSales?: number;
}

interface CourseSalesTableProps {
  courses: CoursePerformanceItem[];
  title?: string;
  className?: string;
}

export function CourseSalesTable({
  courses,
  title = "Dash board",
  className,
}: CourseSalesTableProps) {
  const maxSales = Math.max(...courses.map((c) => c.sales), 1);

  return (
    <div className={cn("bg-white rounded-xl p-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
        <button className="px-5 py-3 border border-gray-800 rounded-md text-sm font-medium text-gray-800 hover:bg-gray-50 transition-colors">
          View All
        </button>
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        {/* Table Header */}
        <div className="bg-gray-100 flex items-center justify-between px-5 py-4 rounded-t-lg">
          <span className="font-semibold text-gray-900">Course</span>
          <span className="font-medium text-gray-900 w-24 text-right">
            Sales
          </span>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-gray-100">
          {courses.map((course) => (
            <div key={course.id} className="px-4 py-2 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">{course.title}</span>
                <span className="text-gray-600 w-16 text-right">
                  {course.sales}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="h-2 relative w-full">
                <div className="absolute inset-0 bg-primary/15 rounded-full" />
                <div
                  className="absolute top-0 left-0 h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${(course.sales / maxSales) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
