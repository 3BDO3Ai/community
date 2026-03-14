"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  STUDENT_QUERY_KEYS,
  useStudentProfile,
  useStarsHistory,
  useStudentPoints,
  useStudentDollarValue,
  useStudentCourses,
} from "@/hooks/student/useStudentDashboard";
import {
  getStudentAnalytics,
  getStudentCourses,
} from "@/services/student/dashboard.api";
import { getCourseDetails } from "@/services/public/course.api";
import { getStudentTaskContent } from "@/services/student/student-content.api";
import { Skeleton } from "@/components/ui/skeleton";
import StudentStatsDisplay from "@/components/student/StudentStatsDisplay";
import BatteryIndicator from "@/components/shared/BatteryIndicator";

const TABS = [
  { key: "dashboard", label: "Dashboard", href: "" },
  { key: "courses", label: "Courses", href: "/courses" },
  { key: "academic-records", label: "Academic Records", href: "/academic-records" },
  { key: "wallet", label: "Wallet", href: "/wallet" },
  { key: "leaderboard", label: "Leaderboard", href: "/leaderboard" },
  { key: "achievements", label: "Achievements", href: "/achievements" },
  { key: "settings", label: "Settings", href: "/settings" },
] as const;

export default function StudentDashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = useQueryClient();
  const params = useParams<{ locale: string }>();
  const pathname = usePathname();
  const locale = params?.locale ?? "en";
  const basePath = `/${locale}/student/dashboard`;

  const { data: profile, isLoading } = useStudentProfile();
  const { data: starsHistory } = useStarsHistory();
  const { data: pointsState } = useStudentPoints();
  const { data: dollarValueState } = useStudentDollarValue();
  const { data: coursesData } = useStudentCourses(1);

  const activeCourseId =
    coursesData?.courses?.find((course) => !course.is_completed)?.id ??
    coursesData?.courses?.[0]?.id ??
    null;

  const { data: starsFromCurrentTask } = useQuery({
    queryKey: ["student", "dashboard", "top-stats", "stars", "current-task", activeCourseId],
    enabled: Boolean(activeCourseId),
    staleTime: 2 * 60 * 1000,
    queryFn: async () => {
      if (!activeCourseId) return null;

      const details = await getCourseDetails(activeCourseId);
      const currentTaskId = Number(details?.current_task?.id ?? 0);
      if (!currentTaskId) return null;

      const taskData = await getStudentTaskContent(String(activeCourseId), String(currentTaskId));
      return Number(taskData?.student_stars ?? 0);
    },
  });

  const stars = starsFromCurrentTask ?? starsHistory?.total_stars ?? profile?.badges_count ?? 0;
  const points = pointsState?.points ?? profile?.coins ?? 0;
  const dollarValue = Math.round(dollarValueState?.total_dollar_value ?? points * 10);


  const activeTab = TABS.find((tab) => {
    if (tab.href === "") {
      return pathname === basePath || pathname === basePath + "/";
    }
    return pathname.startsWith(basePath + tab.href);
  })?.key ?? "dashboard";

  useEffect(() => {
    if (!pathname.startsWith(basePath)) return;

    void queryClient.prefetchQuery({
      queryKey: STUDENT_QUERY_KEYS.analytics("month"),
      queryFn: () => getStudentAnalytics("month"),
    });

    void queryClient.prefetchQuery({
      queryKey: STUDENT_QUERY_KEYS.courses(1),
      queryFn: () => getStudentCourses(1),
    });
  }, [basePath, pathname, queryClient]);

  return (
    <div className="min-h-screen bg-[#f2f2f2]">

      {/* ─── Blue Band ─────────────────────────────────────── */}
      {/* Full-width #e5ebff band; 80px shows above the white card */}
      <div className="relative bg-[#e5ebff] overflow-hidden">
        {/* Decorative diamonds — clipped to match 1280px right edge on a 1440px canvas */}
        <div className="absolute right-[max(80px,calc((100%-1280px)/2))] top-0 bottom-0 w-[221px] opacity-30 pointer-events-none">
          <svg viewBox="0 0 221 299" fill="none" className="w-full h-full">
            <path d="M111 144L151 104L191 144L151 184Z" fill="#c7d4ff" />
            <path d="M181 192L221 152L261 192L221 232Z" fill="#c7d4ff" />
            <path d="M40 221L80 181L120 221L80 261Z" fill="#c7d4ff" />
          </svg>
        </div>

        {/* 80px blue spacer — visible above the white card */}
        <div className="h-20" />

        {/* White card — 1280px wide, centered, rounded top corners */}
        <div className="max-w-[1280px] mx-auto bg-white rounded-t-2xl px-10 pt-8 pb-0">
          {/* Profile row: avatar+name on left, stats on right */}
          <div className="flex items-center justify-between gap-6">

            {/* Left: Avatar + Name */}
            <div className="flex items-center gap-6">
              {/* Avatar */}
              {isLoading ? (
                <Skeleton className="size-20 rounded-full shrink-0" />
              ) : (
                <div className="relative size-20 rounded-full overflow-hidden border-2 border-white shadow-md shrink-0">
                  <Image
                    src={profile?.avatar || "/images/icons/default-avatar.png"}
                    alt={profile?.full_name || "Student"}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              {/* Name / headline + Battery */}
              <div className="flex items-center gap-3">
                <div className="flex flex-col gap-2">
                  {isLoading ? (
                    <>
                      <Skeleton className="h-9 w-60" />
                      <Skeleton className="h-5 w-80" />
                    </>
                  ) : (
                    <>
                      <h1 className="font-montserrat font-semibold text-2xl text-[#0d0d0d] leading-[1.5]">
                        Hello, {profile?.full_name?.split(" ")[0] || "Student"} 👋🏻
                      </h1>
                      <p className="font-montserrat text-base text-[#666] leading-[1.4]">
                        {profile?.headline || "Welcome back to your dashboard"}
                      </p>
                    </>
                  )}
                </div>
                {!isLoading && profile && (
                  <BatteryIndicator
                    level="beginner"
                    percentage={Math.min(profile.coins ?? 0, 100)}
                    size="md"
                  />
                )}
              </div>
            </div>

            {/* Right: Stars / Points / Dollar Value */}
            {!isLoading && profile && (
              <div className="flex items-center shrink-0">
                <StudentStatsDisplay
                  stars={stars}
                  points={points}
                  dollarValue={dollarValue}
                />
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-4 pb-4">
            <Link
              href={`/${locale}/courses`}
              className="bg-[#ff7f24] text-white font-montserrat font-semibold text-base px-6 h-12 rounded-lg flex items-center justify-center hover:bg-[#e66d15] transition-colors"
            >
              Continue Learning
            </Link>
            <Link
              href={`/${locale}/courses`}
              className="bg-[#f5f7fa] text-[#0d0d0d] font-montserrat font-semibold text-base px-6 h-12 rounded-lg flex items-center justify-center hover:bg-[#ebedf0] transition-colors"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      </div>

      {/* ─── Tab Navigation ──────────────────────────────── */}
      {/*
        Outer sticky div uses bg-[#f2f2f2] so the page background shows on the sides.
        Inner max-w-[1280px] div is bg-white with the bottom border — matching the card width exactly.
      */}
      <div className="sticky top-0 z-30 bg-[#f2f2f2]">
        <div className="max-w-[1280px] mx-auto bg-white border-b border-[#e6e6e6]">
          <nav className="flex gap-0 overflow-x-auto scrollbar-none">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <Link
                  key={tab.key}
                  href={basePath + tab.href}
                  className={`
                    flex-1 min-w-0 flex items-center justify-center py-5 px-4
                    font-montserrat font-semibold text-base whitespace-nowrap
                    border-b-2 transition-colors
                    ${
                      isActive
                        ? "text-[#ff7f24] border-[#ff7f24]"
                        : "text-[#999] border-transparent hover:text-[#0d0d0d] hover:border-[#ccc]"
                    }
                  `}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* ─── Content ─────────────────────────────────────── */}
      <main className="max-w-[1280px] mx-auto bg-white px-10 py-10">{children}</main>

      {/* ─── Footer ──────────────────────────────────────── */}
      <footer className="bg-white border-t border-[#f5f5f5]">
        <div className="max-w-[1280px] mx-auto px-10 h-[60px] flex items-center justify-center">
          <p className="font-montserrat font-medium text-sm text-[#6e7485] text-center">
            © {new Date().getFullYear()} - Delveng. All rights reserved
          </p>
        </div>
      </footer>
    </div>
  );
}
