"use client";

import { useState } from "react";
import { ClipboardList, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useStudentAssignments,
  useStudentQuizzes,
} from "@/hooks/student/useStudentDashboard";

type TabFilter = "all" | "pending" | "completed" | "overdue";

export default function AssignmentsView() {
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<TabFilter>("all");
  const { data, isLoading } = useStudentAssignments(page);
  const { data: quizData, isLoading: quizzesLoading } = useStudentQuizzes(1);

  const tabs: { key: TabFilter; label: string; icon: React.ReactNode }[] = [
    { key: "all", label: "All", icon: <ClipboardList className="size-4" /> },
    { key: "pending", label: "Pending", icon: <Clock className="size-4" /> },
    {
      key: "completed",
      label: "Completed",
      icon: <CheckCircle2 className="size-4" />,
    },
    {
      key: "overdue",
      label: "Overdue",
      icon: <AlertCircle className="size-4" />,
    },
  ];

  const assignments: any[] = data?.assignments ?? [];
  const quizzes: any[] = quizData?.quizzes ?? [];
  const pagination = data?.pagination;

  const filteredAssignments = assignments.filter((a: any) => {
    if (activeTab === "all") return true;
    if (activeTab === "completed") return a.status === "completed" || a.submitted;
    if (activeTab === "pending")
      return a.status === "pending" || (!a.submitted && !a.overdue);
    if (activeTab === "overdue") return a.status === "overdue" || a.overdue;
    return true;
  });

  if (isLoading) return <AssignmentsSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="font-montserrat font-bold text-2xl text-[#0d0d0d]">
          Assignments & Quizzes
        </h2>
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full font-montserrat text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? "bg-[#ff7f24] text-white"
                  : "bg-[#f5f5f5] text-[#666] hover:bg-[#eee]"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredAssignments.length > 0 ? (
        <div className="space-y-3">
          {filteredAssignments.map((assignment: any, i: number) => (
            <AssignmentCard key={assignment.id ?? i} assignment={assignment} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<ClipboardList className="size-12 text-[#ccc]" />}
          title="No assignments found"
          description="You don't have any assignments in this category yet."
        />
      )}

      {quizzes.length > 0 && (
        <div className="mt-8">
          <h3 className="font-montserrat font-bold text-xl text-[#0d0d0d] mb-4">
            Quizzes
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quizzes.map((quiz: any, i: number) => (
              <QuizCard key={quiz.id ?? i} quiz={quiz} />
            ))}
          </div>
        </div>
      )}

      {pagination && pagination.total_pages > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-lg border border-[#e6e6e6] font-montserrat text-sm disabled:opacity-50 hover:bg-[#f5f5f5] transition-colors"
          >
            Previous
          </button>
          {Array.from({ length: pagination.total_pages }, (_, i) => i + 1).map(
            (p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-10 h-10 rounded-lg font-montserrat text-sm font-medium transition-colors ${
                  p === page
                    ? "bg-[#ff7f24] text-white"
                    : "border border-[#e6e6e6] text-[#666] hover:bg-[#f5f5f5]"
                }`}
              >
                {p}
              </button>
            )
          )}
          <button
            onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}
            disabled={page === pagination.total_pages}
            className="px-4 py-2 rounded-lg border border-[#e6e6e6] font-montserrat text-sm disabled:opacity-50 hover:bg-[#f5f5f5] transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

function AssignmentCard({ assignment }: { assignment: any }) {
  const statusColor: Record<string, string> = {
    completed: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    overdue: "bg-red-100 text-red-700",
  };

  const status =
    assignment.status ??
    (assignment.submitted
      ? "completed"
      : assignment.overdue
      ? "overdue"
      : "pending");

  return (
    <div className="bg-white rounded-xl border border-[#f0f0f0] p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:shadow-md transition-shadow">
      <div className="w-12 h-12 rounded-xl bg-[#E5EBFF] flex items-center justify-center shrink-0">
        <ClipboardList className="size-6 text-[#0B51FF]" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-montserrat font-semibold text-base text-[#0d0d0d] line-clamp-1">
          {assignment.title ?? assignment.name ?? "Assignment"}
        </h3>
        <p className="font-montserrat text-sm text-[#999] mt-0.5">
          {assignment.course_name && (
            <span>{assignment.course_name} · </span>
          )}
          {assignment.due_date && (
            <span>Due: {new Date(assignment.due_date).toLocaleDateString()}</span>
          )}
        </p>
      </div>
      {assignment.grade != null && (
        <div className="shrink-0">
          <span className="font-montserrat font-bold text-lg text-[#0B51FF]">
            {assignment.grade}%
          </span>
        </div>
      )}
      <span
        className={`shrink-0 px-3 py-1 rounded-full font-montserrat text-xs font-medium capitalize ${
          statusColor[status] ?? "bg-gray-100 text-gray-600"
        }`}
      >
        {status}
      </span>
    </div>
  );
}

function QuizCard({ quiz }: { quiz: any }) {
  return (
    <div className="bg-white rounded-xl border border-[#f0f0f0] p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#FFF3E8] flex items-center justify-center shrink-0">
          <ClipboardList className="size-5 text-[#ff7f24]" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-montserrat font-semibold text-sm text-[#0d0d0d] line-clamp-1">
            {quiz.title ?? quiz.name ?? "Quiz"}
          </h4>
          <p className="font-montserrat text-xs text-[#999] mt-1">
            {quiz.course_name && <span>{quiz.course_name}</span>}
          </p>
        </div>
      </div>
      {quiz.score != null && (
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 h-2 bg-[#f0f0f0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#ff7f24] rounded-full"
              style={{ width: `${Math.min(quiz.score, 100)}%` }}
            />
          </div>
          <span className="font-montserrat text-xs font-semibold text-[#666]">
            {quiz.score}%
          </span>
        </div>
      )}
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      {icon}
      <h3 className="font-montserrat font-semibold text-base text-[#666] mt-4">
        {title}
      </h3>
      <p className="font-montserrat text-sm text-[#999] mt-1">{description}</p>
    </div>
  );
}

function AssignmentsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Skeleton className="h-8 w-52" />
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-9 w-24 rounded-full" />
          ))}
        </div>
      </div>
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
