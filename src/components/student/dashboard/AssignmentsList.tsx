"use client";

import type { StudentAssignment } from "@/types/student/dashboard.types";

interface AssignmentsListProps {
  assignments: StudentAssignment[];
}

export default function AssignmentsList({ assignments }: AssignmentsListProps) {
  const displayItems = (assignments ?? []).slice(0, 4);

  return (
    <div className="bg-white rounded-xl border border-[#e6e6e6] p-6 h-full flex flex-col">
      <h3 className="font-montserrat font-bold text-base text-[#0d0d0d] mb-4">
        Assignments
      </h3>
      <div className="flex flex-col gap-3 flex-1">
        {displayItems.length > 0 ? (
          displayItems.map((assignment, i) => (
            <div key={assignment?.id || i} className="flex items-center justify-between">
              <p className="font-montserrat text-sm text-[#0d0d0d] truncate max-w-[200px]">
                {assignment?.course_title || "Untitled Course"}
              </p>
              <div className="flex items-center gap-3 flex-1 ml-4">
                <div className="flex-1 h-1.5 bg-[#f2f2f2] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(0, Math.min(100, assignment?.progress_percent ?? 0))}%`,
                      backgroundColor:
                        (assignment?.progress_percent ?? 0) >= 80
                          ? "#11a75c"
                          : (assignment?.progress_percent ?? 0) >= 50
                            ? "#ff7f24"
                            : "#ff3838",
                    }}
                  />
                </div>
                <span className="font-montserrat text-xs font-semibold text-[#ff3838] min-w-[35px] text-right">
                  {Math.max(0, Math.min(100, assignment?.progress_percent ?? 0))}%
                </span>
              </div>
            </div>
          ))
        ) : (
          <p className="font-montserrat text-sm text-[#999] text-center py-4">
            No assignments yet
          </p>
        )}
      </div>
    </div>
  );
}
