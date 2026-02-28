"use client";

import { useState } from "react";
import { useStudentCourses } from "@/hooks/student/useStudentDashboard";
import StudentCourseCard from "@/components/student/courses/StudentCourseCard";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight, BookOpen } from "lucide-react";

type FilterTab = "active" | "completed";

export default function StudentCoursesPage() {
  const [filter, setFilter] = useState<FilterTab>("active");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useStudentCourses(page);

  const allCourses = data?.courses ?? [];
  const pagination = data?.pagination;
  const totalPages = pagination?.total_pages ?? 1;

  const filteredCourses = allCourses.filter((c) =>
    filter === "active"
      ? !c.is_completed
      : c.is_completed
  );

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex gap-3">
        <button
          onClick={() => { setFilter("active"); setPage(1); }}
          className={`
            px-6 h-10 rounded-full font-montserrat font-semibold text-sm transition-colors
            ${filter === "active"
              ? "bg-[#ff7f24] text-white"
              : "bg-[#f5f7fa] text-[#0d0d0d] hover:bg-[#ebedf0]"
            }
          `}
        >
          Active Courses
        </button>
        <button
          onClick={() => { setFilter("completed"); setPage(1); }}
          className={`
            px-6 h-10 rounded-full font-montserrat font-semibold text-sm transition-colors
            ${filter === "completed"
              ? "bg-[#ff7f24] text-white"
              : "bg-[#f5f7fa] text-[#0d0d0d] hover:bg-[#ebedf0]"
            }
          `}
        >
          Completed Courses
        </button>
      </div>

      {/* Course Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden border border-[#e6e6e6]">
              <Skeleton className="aspect-[16/10]" />
              <div className="p-4 space-y-3">
                <Skeleton className="h-4 w-16 rounded-full" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-2 rounded-full" />
                <Skeleton className="h-10 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCourses.map((course) => (
            <StudentCourseCard key={course.id} course={course} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#e6e6e6] p-12 text-center">
          <BookOpen className="size-12 mx-auto text-[#ccc] mb-4" />
          <p className="font-montserrat text-base text-[#666]">
            {filter === "active"
              ? "No active courses. Start a new course to see it here!"
              : "No completed courses yet. Keep learning!"}
          </p>
        </div>
      )}

      {/* Pagination — blue themed */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="size-10 rounded-full border border-[#e6e6e6] flex items-center justify-center hover:bg-[#f5f7fa] disabled:opacity-40 transition-colors"
          >
            <ChevronLeft className="size-5 text-[#666]" />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .slice(Math.max(0, page - 3), page + 2)
            .map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`
                  size-10 rounded-full font-montserrat font-medium text-sm transition-colors
                  ${p === page
                    ? "bg-[#0027b2] text-white"
                    : "border border-[#e6e6e6] text-[#666] hover:bg-[#f5f7fa]"
                  }
                `}
              >
                {String(p).padStart(2, "0")}
              </button>
            ))}
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="size-10 rounded-full border border-[#0027b2] bg-[#0027b2] flex items-center justify-center hover:bg-[#001d8a] disabled:opacity-40 transition-colors"
          >
            <ChevronRight className="size-5 text-white" />
          </button>
        </div>
      )}
    </div>
  );
}
