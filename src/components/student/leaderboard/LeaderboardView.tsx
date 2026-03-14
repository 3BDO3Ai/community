"use client";

import Image from "next/image";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useStudentLeaderboard,
} from "@/hooks/student/useStudentDashboard";
import type {
  LeaderboardEntry,
  LeaderboardResponse,
} from "@/types/student/dashboard.types";

/* ────────────────────────────────────────────────────────────
   Helpers
──────────────────────────────────────────────────────────── */

function getWeekRange(offsetWeeks = 0): string {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday
  const monday = new Date(now);
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1) + offsetWeeks * 7);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const fmt = (d: Date) =>
    d.toLocaleDateString("en-US", { day: "numeric", month: "short" });
  return `${fmt(monday)} - ${fmt(sunday)}`;
}

/* ────────────────────────────────────────────────────────────
   Mock Data (API-shaped fallback)
──────────────────────────────────────────────────────────── */

const MOCK_LEADERBOARD_BY_WEEK: Record<"this_week" | "last_week", LeaderboardResponse> = {
  this_week: {
    course_name: "Civil Engineering – Structural Design",
    date_range: "1 Mar - 7 Mar",
    current_user_rank: 6,
    total_students: 38,
    entries: [
      { user_id: 1, full_name: "Sarah Adel", avatar: null, rank: 1, coins: 2850, badges_count: 2850, completed_courses: 2850, is_current_user: false },
      { user_id: 2, full_name: "Ali Hassan", avatar: null, rank: 2, coins: 2510, badges_count: 2240, completed_courses: 2700, is_current_user: false },
      { user_id: 3, full_name: "Ahmed Roshdy", avatar: null, rank: 3, coins: 2370, badges_count: 2100, completed_courses: 2480, is_current_user: false },
      { user_id: 4, full_name: "Ahmed Ali", avatar: null, rank: 4, coins: 980, badges_count: 980, completed_courses: 4, is_current_user: false },
      { user_id: 5, full_name: "Mona Salem", avatar: null, rank: 5, coins: 910, badges_count: 920, completed_courses: 4, is_current_user: false },
      { user_id: 6, full_name: "You", avatar: null, rank: 6, coins: 860, badges_count: 880, completed_courses: 4, is_current_user: true },
      { user_id: 7, full_name: "Omar Tarek", avatar: null, rank: 7, coins: 830, badges_count: 810, completed_courses: 3, is_current_user: false },
      { user_id: 8, full_name: "Nour Emad", avatar: null, rank: 8, coins: 780, badges_count: 760, completed_courses: 3, is_current_user: false },
    ],
  },
  last_week: {
    course_name: "Civil Engineering – Structural Design",
    date_range: "22 Feb - 28 Feb",
    current_user_rank: 4,
    total_students: 36,
    entries: [
      { user_id: 1, full_name: "Ali Hassan", avatar: null, rank: 1, coins: 2680, badges_count: 2510, completed_courses: 2920, is_current_user: false },
      { user_id: 2, full_name: "Sarah Adel", avatar: null, rank: 2, coins: 2410, badges_count: 2320, completed_courses: 2710, is_current_user: false },
      { user_id: 3, full_name: "You", avatar: null, rank: 3, coins: 2190, badges_count: 2080, completed_courses: 2520, is_current_user: true },
      { user_id: 4, full_name: "Ahmed Roshdy", avatar: null, rank: 4, coins: 960, badges_count: 930, completed_courses: 4, is_current_user: false },
      { user_id: 5, full_name: "Ahmed Ali", avatar: null, rank: 5, coins: 910, badges_count: 900, completed_courses: 4, is_current_user: false },
      { user_id: 6, full_name: "Mona Salem", avatar: null, rank: 6, coins: 845, badges_count: 820, completed_courses: 3, is_current_user: false },
      { user_id: 7, full_name: "Omar Tarek", avatar: null, rank: 7, coins: 800, badges_count: 780, completed_courses: 3, is_current_user: false },
      { user_id: 8, full_name: "Nour Emad", avatar: null, rank: 8, coins: 760, badges_count: 740, completed_courses: 3, is_current_user: false },
    ],
  },
};

function StatIcon({
  src,
  alt,
  size,
}: {
  src: string;
  alt: string;
  size: number;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      className="object-contain"
    />
  );
}

/* ────────────────────────────────────────────────────────────
   Main Component
──────────────────────────────────────────────────────────── */

export default function LeaderboardView() {
  const { data: leaderboard, isLoading } = useStudentLeaderboard();
  const [activeTab, setActiveTab] = useState<"this_week" | "last_week">(
    "this_week"
  );

  if (isLoading) return <LeaderboardSkeleton />;

  const activeFallback = MOCK_LEADERBOARD_BY_WEEK[activeTab];
  const useFallback = !leaderboard?.entries?.length;
  const effectiveData = useFallback ? activeFallback : leaderboard;

  const entries = effectiveData?.entries ?? [];
  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  const courseName =
    effectiveData?.course_name || "Civil Engineering – Structural Design";
  const dateRange =
    effectiveData?.date_range ||
    (activeTab === "this_week" ? getWeekRange(0) : getWeekRange(-1));

  return (
    <div className="-mx-10 -my-10 bg-[#EEF2F7] min-h-full px-8 pb-10">
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex items-start justify-between pt-8 pb-6">
        <div className="flex flex-col gap-1.5">
          {/* Breadcrumb */}
          <span className="font-montserrat text-sm text-[#6B7280]">
            Leaderboard
          </span>
          {/* Course title */}
          <h1 className="font-montserrat font-semibold text-[28px] leading-tight text-[#007BFF] md:text-[36px] md:leading-[44px]">
            {courseName}
          </h1>
          {/* Date range */}
          <span className="font-montserrat text-base font-medium text-[#4A5568]">
            {dateRange}
          </span>
        </div>

        {/* Week Toggle */}
        <div className="flex items-center mt-2">
          <button
            onClick={() => setActiveTab("this_week")}
            className={`
              font-montserrat font-semibold text-base px-6 py-2.5 rounded-lg transition-all
              ${
                activeTab === "this_week"
                  ? "bg-[#FF7F24] text-white shadow-sm"
                  : "bg-[#ECEEF2] text-[#8795A9] border border-transparent hover:bg-[#E4E8EE]"
              }
            `}
          >
            This week
          </button>
          <button
            onClick={() => setActiveTab("last_week")}
            className={`
              font-montserrat font-semibold text-base px-6 py-2.5 rounded-lg transition-all ml-2
              ${
                activeTab === "last_week"
                  ? "bg-[#FF7F24] text-white shadow-sm"
                  : "bg-[#ECEEF2] text-[#8795A9] border border-transparent hover:bg-[#E4E8EE]"
              }
            `}
          >
            Last week
          </button>
        </div>
      </div>

      {/* ── Top 3 Cards ─────────────────────────────────────── */}
      {top3.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          {top3.map((entry) => (
            <TopThreeCard key={entry.user_id} entry={entry} />
          ))}
        </div>
      )}

      {/* ── Leaderboard rows (rank 4+) ───────────────────────── */}
      {rest.length > 0 && (
        <div className="flex flex-col gap-3">
          {rest.map((entry) => (
            <LeaderboardRow key={entry.user_id} entry={entry} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {entries.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <StatIcon src="/icons/leaderboard/Ster.svg" alt="Leaderboard" size={48} />
          <p className="font-montserrat text-base text-[#9CA3AF]">
            Leaderboard data coming soon
          </p>
        </div>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   Top 3 Card
──────────────────────────────────────────────────────────── */

function TopThreeCard({ entry }: { entry: LeaderboardEntry }) {
  const rankColors: Record<number, string> = {
    1: "#FF7F24",
    2: "#FBBF24",
    3: "#9CA3AF",
  };
  const badgeColor = rankColors[entry.rank] ?? "#6B7280";

  return (
    <div
      className={`
        bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-8 flex flex-col items-center gap-4
        ${entry.is_current_user ? "ring-2 ring-[#FF7F24] ring-offset-2" : ""}
      `}
    >
      {/* Avatar with rank badge */}
      <div className="relative">
        <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-md">
          <Image
            src={entry.avatar || "/images/avatar.png"}
            alt={entry.full_name}
            width={96}
            height={96}
            className="object-cover w-full h-full"
          />
        </div>
        {/* Rank badge */}
        <div
          className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center text-white font-montserrat font-bold text-sm shadow-md border-2 border-white"
          style={{ backgroundColor: badgeColor }}
        >
          {entry.rank}
        </div>
      </div>

      {/* Name */}
      <h3 className="font-montserrat font-semibold text-[20px] text-[#050C0D] text-center leading-snug">
        {entry.full_name}
        {entry.is_current_user && (
          <span className="block text-xs text-[#FF7F24] font-normal mt-0.5">
            (You)
          </span>
        )}
      </h3>

      {/* Stats row */}
      <div className="flex items-start justify-between w-full pt-2 border-t border-[#F3F4F6]">
        {/* Courses */}
        <div className="flex flex-col items-center gap-1 flex-1">
          <StatIcon src="/icons/leaderboard/Ster.svg" alt="Completed courses" size={26} />
          <span className="font-montserrat font-semibold text-base text-[#050C0D]">
            {entry.completed_courses}
          </span>
        </div>
        {/* Coins */}
        <div className="flex flex-col items-center gap-1 flex-1">
          <StatIcon src="/icons/leaderboard/point.svg" alt="Points" size={26} />
          <span className="font-montserrat font-semibold text-base text-[#050C0D]">
            {entry.coins}
          </span>
        </div>
        {/* Badges */}
        <div className="flex flex-col items-center gap-1 flex-1">
          <StatIcon src="/icons/leaderboard/Dollar%20Value.svg" alt="Dollar value" size={26} />
          <span className="font-montserrat font-semibold text-base text-[#050C0D]">
            {entry.badges_count}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   Leaderboard Row (rank 4+)
──────────────────────────────────────────────────────────── */

function LeaderboardRow({ entry }: { entry: LeaderboardEntry }) {
  return (
    <div
      className={`
        bg-white rounded-2xl shadow-sm border border-[#E5E7EB]
        flex items-center gap-4 px-6 h-[88px]
        ${entry.is_current_user ? "ring-2 ring-[#FF7F24] ring-offset-1" : ""}
      `}
    >
      {/* Rank number */}
      <div className="w-8 flex-shrink-0 text-center">
        <span className="font-montserrat font-medium text-base text-[#9CA3AF]">
          {entry.rank}
        </span>
      </div>

      {/* Avatar + Name */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0 border-2 border-white shadow-sm">
          <Image
            src={entry.avatar || "/images/avatar.png"}
            alt={entry.full_name}
            width={48}
            height={48}
            className="object-cover w-full h-full"
          />
        </div>
        <div className="min-w-0">
          <span
            className={`font-montserrat font-medium text-base truncate block ${
              entry.is_current_user ? "text-[#FF7F24]" : "text-[#050C0D]"
            }`}
          >
            {entry.full_name}
            {entry.is_current_user && (
              <span className="ml-1.5 text-xs font-normal">(You)</span>
            )}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="hidden sm:flex items-center gap-6 flex-shrink-0">
        {/* Courses */}
        <div className="flex items-center gap-1.5 w-[120px] justify-center">
          <StatIcon src="/icons/leaderboard/Ster.svg" alt="Completed courses" size={16} />
          <span className="font-montserrat font-medium text-base text-[#050C0D]">
            {entry.completed_courses}
          </span>
        </div>
        {/* Coins */}
        <div className="flex items-center gap-1.5 w-[120px] justify-center">
          <StatIcon src="/icons/leaderboard/point.svg" alt="Points" size={16} />
          <span className="font-montserrat font-medium text-base text-[#050C0D]">
            {entry.coins}
          </span>
        </div>
        {/* Badges */}
        <div className="flex items-center gap-1.5 w-[120px] justify-center">
          <StatIcon src="/icons/leaderboard/Dollar%20Value.svg" alt="Dollar value" size={16} />
          <span className="font-montserrat font-medium text-base text-[#050C0D]">
            {entry.badges_count}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   Skeleton
──────────────────────────────────────────────────────────── */

function LeaderboardSkeleton() {
  return (
    <div className="-mx-10 -my-10 bg-[#EEF2F7] min-h-full px-8 pb-10">
      {/* Header skeleton */}
      <div className="flex items-start justify-between pt-8 pb-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-80" />
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="flex gap-2 mt-2">
          <Skeleton className="h-11 w-28 rounded-lg" />
          <Skeleton className="h-11 w-28 rounded-lg" />
        </div>
      </div>

      {/* Top 3 skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-8 flex flex-col items-center gap-4">
            <Skeleton className="w-24 h-24 rounded-full" />
            <Skeleton className="h-6 w-32" />
            <div className="flex justify-between w-full pt-2 border-t border-[#F3F4F6]">
              {[...Array(3)].map((_, j) => (
                <div key={j} className="flex flex-col items-center gap-1 flex-1">
                  <Skeleton className="w-7 h-7 rounded-full" />
                  <Skeleton className="h-5 w-10" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Rows skeleton */}
      <div className="flex flex-col gap-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl h-[88px] flex items-center px-6 gap-4">
            <Skeleton className="w-8 h-5" />
            <Skeleton className="w-12 h-12 rounded-full" />
            <Skeleton className="h-5 w-36 flex-1" />
            <div className="hidden sm:flex gap-6">
              {[...Array(3)].map((_, j) => (
                <Skeleton key={j} className="h-5 w-16" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

