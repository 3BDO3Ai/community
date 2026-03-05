"use client";

import Image from "next/image";
import { Trophy, Medal, Star, Crown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useStudentLeaderboard,
  useStudentProfile,
} from "@/hooks/student/useStudentDashboard";
import StatCard from "@/components/student/dashboard/StatCard";

const RANK_STYLES: Record<number, { bg: string; text: string; icon: React.ReactNode }> = {
  1: {
    bg: "bg-[#fff7e0] border-[#f5c842]",
    text: "text-[#b8860b]",
    icon: <Crown className="w-4 h-4 text-[#f5c842]" />,
  },
  2: {
    bg: "bg-[#f2f4f7] border-[#b0b8c9]",
    text: "text-[#6b7280]",
    icon: <Medal className="w-4 h-4 text-[#9ca3af]" />,
  },
  3: {
    bg: "bg-[#fff3ef] border-[#f4a27a]",
    text: "text-[#c2540a]",
    icon: <Medal className="w-4 h-4 text-[#f97316]" />,
  },
};

export default function LeaderboardView() {
  const { data: leaderboard, isLoading } = useStudentLeaderboard();
  const { data: profile } = useStudentProfile();

  if (isLoading) {
    return <LeaderboardSkeleton />;
  }

  const entries = leaderboard?.entries ?? [];
  const currentUserRank = leaderboard?.current_user_rank;
  const currentUserEntry = entries.find((e) => e.is_current_user);

  return (
    <div className="space-y-8">
      <h2 className="font-montserrat font-bold text-[28px] text-[#0d0d0d] leading-[1.5]">
        Leaderboard
      </h2>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={Crown}
          value={currentUserRank ?? "—"}
          label="Your Rank"
          iconBgColor="#fff7e0"
          iconColor="#f5c842"
        />
        <StatCard
          icon={Trophy}
          value={currentUserEntry?.completed_courses ?? 0}
          label="Completed Courses"
          iconBgColor="#d7ffeb"
          iconColor="#11a75c"
        />
        <StatCard
          icon={Star}
          value={profile?.coins ?? 0}
          label="Coins Earned"
          iconBgColor="#fff0e5"
          iconColor="#ff7f24"
        />
      </div>

      {/* Top 3 podium */}
      {entries.length >= 3 && (
        <div className="flex items-end justify-center gap-4 py-6">
          <PodiumCard entry={entries[1]} rank={2} />
          <PodiumCard entry={entries[0]} rank={1} elevated />
          <PodiumCard entry={entries[2]} rank={3} />
        </div>
      )}

      {/* Full Leaderboard Table */}
      <div className="rounded-2xl border border-[#e6e6e6] overflow-hidden">
        <div className="px-6 py-4 bg-[#f8f9fb] border-b border-[#e6e6e6]">
          <p className="font-montserrat font-semibold text-base text-[#0d0d0d]">
            All Students
          </p>
        </div>

        <div className="divide-y divide-[#f0f0f0]">
          {entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Trophy className="w-12 h-12 text-[#ccc]" />
              <p className="font-montserrat text-base text-[#999]">
                Leaderboard data coming soon
              </p>
            </div>
          ) : (
            entries.map((entry) => {
              const rankStyle = RANK_STYLES[entry.rank];
              const isCurrentUser = entry.is_current_user;
              return (
                <div
                  key={entry.user_id}
                  className={`flex items-center gap-4 px-6 py-4 transition-colors ${
                    isCurrentUser ? "bg-[#fff8f3]" : "hover:bg-[#fafafa]"
                  }`}
                >
                  {/* Rank badge */}
                  <div
                    className={`flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-full border font-montserrat font-bold text-sm
                      ${rankStyle ? `${rankStyle.bg} ${rankStyle.text}` : "bg-[#f2f2f2] border-[#e6e6e6] text-[#666]"}`}
                  >
                    {rankStyle?.icon ?? entry.rank}
                  </div>

                  {/* Avatar */}
                  <div className="relative flex-shrink-0 w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm">
                    <Image
                      src={entry.avatar || "/images/icons/default-avatar.png"}
                      alt={entry.full_name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Name & rank label */}
                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-montserrat font-semibold text-sm leading-[1.4] truncate ${
                        isCurrentUser ? "text-[#ff7f24]" : "text-[#0d0d0d]"
                      }`}
                    >
                      {entry.full_name}
                      {isCurrentUser && (
                        <span className="ml-2 text-xs font-normal text-[#ff7f24]">
                          (You)
                        </span>
                      )}
                    </p>
                    <p className="font-montserrat text-xs text-[#999] mt-0.5">
                      Rank #{entry.rank}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="hidden sm:flex items-center gap-6 flex-shrink-0">
                    <div className="text-center">
                      <p className="font-montserrat font-bold text-sm text-[#0d0d0d]">
                        {entry.completed_courses}
                      </p>
                      <p className="font-montserrat text-xs text-[#999]">Courses</p>
                    </div>
                    <div className="text-center">
                      <p className="font-montserrat font-bold text-sm text-[#0d0d0d]">
                        {entry.badges_count}
                      </p>
                      <p className="font-montserrat text-xs text-[#999]">Badges</p>
                    </div>
                    <div className="text-center">
                      <p className="font-montserrat font-bold text-sm text-[#ff7f24]">
                        {entry.coins}
                      </p>
                      <p className="font-montserrat text-xs text-[#999]">Coins</p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Podium card ── */
interface PodiumCardProps {
  entry: {
    user_id: number;
    full_name: string;
    avatar: string | null;
    rank: number;
    coins: number;
    completed_courses: number;
    badges_count: number;
    is_current_user: boolean;
  };
  rank: number;
  elevated?: boolean;
}

function PodiumCard({ entry, rank, elevated = false }: PodiumCardProps) {
  const medalColors: Record<number, string> = {
    1: "#f5c842",
    2: "#9ca3af",
    3: "#f97316",
  };
  return (
    <div className={`flex flex-col items-center gap-2 ${elevated ? "mb-0" : "mb-4"}`}>
      {elevated && <Crown className="w-6 h-6 text-[#f5c842]" />}
      <div
        className={`relative rounded-full overflow-hidden border-4 shadow-md ${
          elevated ? "w-20 h-20" : "w-14 h-14"
        }`}
        style={{ borderColor: medalColors[rank] }}
      >
        <Image
          src={entry.avatar || "/images/icons/default-avatar.png"}
          alt={entry.full_name}
          fill
          className="object-cover"
        />
      </div>
      <div
        className={`flex items-center justify-center rounded-full font-montserrat font-bold text-white text-sm ${
          elevated ? "w-7 h-7" : "w-6 h-6"
        }`}
        style={{ backgroundColor: medalColors[rank] }}
      >
        {rank}
      </div>
      <p className="font-montserrat font-semibold text-sm text-[#0d0d0d] text-center max-w-[90px] truncate">
        {entry.full_name}
      </p>
      <p className="font-montserrat text-xs text-[#ff7f24] font-bold">
        {entry.coins} coins
      </p>
    </div>
  );
}

/* ── Skeleton ── */
function LeaderboardSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-9 w-48" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      <div className="rounded-2xl border border-[#e6e6e6] overflow-hidden">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-6 py-4 border-b border-[#f0f0f0]">
            <Skeleton className="w-9 h-9 rounded-full" />
            <Skeleton className="w-10 h-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-20" />
            </div>
            <div className="hidden sm:flex gap-6">
              <Skeleton className="h-8 w-16 rounded" />
              <Skeleton className="h-8 w-16 rounded" />
              <Skeleton className="h-8 w-16 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
