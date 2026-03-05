"use client";

import Image from "next/image";
import { Award, Lock, Star, Trophy } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useStudentBadges,
  useStudentProfile,
} from "@/hooks/student/useStudentDashboard";
import StatCard from "@/components/student/dashboard/StatCard";

export default function AchievementsView() {
  const { data: badgesData, isLoading } = useStudentBadges();
  const { data: profile } = useStudentProfile();

  if (isLoading) {
    return <AchievementsSkeleton />;
  }

  const unlockedBadges = badgesData?.unlocked ?? [];
  const lockedBadges = badgesData?.locked ?? [];
  const totalBadges = unlockedBadges.length + lockedBadges.length;

  return (
    <div className="space-y-8">
      <h2 className="font-montserrat font-bold text-[28px] text-[#0d0d0d] leading-[1.5]">
        Achievements
      </h2>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={Award}
          value={unlockedBadges.length}
          label="Badges Unlocked"
          iconBgColor="#e5ebff"
          iconColor="#0027b2"
        />
        <StatCard
          icon={Trophy}
          value={profile?.certificates_count ?? 0}
          label="Certificates Earned"
          iconBgColor="#d7ffeb"
          iconColor="#11a75c"
        />
        <StatCard
          icon={Star}
          value={profile?.coins ?? 0}
          label="Coins Collected"
          iconBgColor="#fff0e5"
          iconColor="#ff7f24"
        />
      </div>

      {/* Unlocked Badges */}
      <section>
        <div className="flex items-center gap-2 mb-5">
          <Award className="w-5 h-5 text-[#0027b2]" />
          <h3 className="font-montserrat font-bold text-xl text-[#0d0d0d]">
            Unlocked Badges
          </h3>
          <span className="ml-1 flex items-center justify-center h-6 px-2 rounded-full bg-[#e5ebff] font-montserrat font-semibold text-xs text-[#0027b2]">
            {unlockedBadges.length}
          </span>
        </div>

        {unlockedBadges.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 gap-3 rounded-2xl border border-dashed border-[#ccc]">
            <Award className="w-12 h-12 text-[#ccc]" />
            <p className="font-montserrat text-base text-[#999]">
              No badges unlocked yet — keep learning!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {unlockedBadges.map((badge) => (
              <BadgeCard key={badge.id} badge={badge} unlocked />
            ))}
          </div>
        )}
      </section>

      {/* Locked Badges */}
      {lockedBadges.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Lock className="w-5 h-5 text-[#999]" />
            <h3 className="font-montserrat font-bold text-xl text-[#0d0d0d]">
              Locked Badges
            </h3>
            <span className="ml-1 flex items-center justify-center h-6 px-2 rounded-full bg-[#f2f2f2] font-montserrat font-semibold text-xs text-[#999]">
              {lockedBadges.length}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {lockedBadges.map((badge) => (
              <BadgeCard key={badge.id} badge={badge} unlocked={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* ── Badge card ── */
interface BadgeEntry {
  id: number;
  title: string;
  type: string;
  description: string;
  image: string;
  unlocked_at?: string | null;
}

function BadgeCard({ badge, unlocked }: { badge: BadgeEntry; unlocked: boolean }) {
  return (
    <div
      className={`flex flex-col items-center gap-3 p-4 rounded-2xl border transition-shadow ${
        unlocked
          ? "bg-white border-[#e5ebff] hover:shadow-md"
          : "bg-[#f9f9f9] border-[#ebebeb] opacity-60"
      }`}
    >
      {/* Badge image */}
      <div
        className={`relative w-16 h-16 rounded-full overflow-hidden flex items-center justify-center ${
          unlocked ? "bg-[#e5ebff]" : "bg-[#ebebeb] grayscale"
        }`}
      >
        {badge.image ? (
          <Image
            src={badge.image}
            alt={badge.title}
            fill
            className="object-cover"
          />
        ) : (
          <Award
            className={`w-8 h-8 ${unlocked ? "text-[#0027b2]" : "text-[#bbb]"}`}
          />
        )}

        {/* Lock overlay */}
        {!unlocked && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-full">
            <Lock className="w-5 h-5 text-white" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="text-center">
        <p
          className={`font-montserrat font-semibold text-sm leading-[1.4] ${
            unlocked ? "text-[#0d0d0d]" : "text-[#999]"
          }`}
        >
          {badge.title}
        </p>
        <p className="font-montserrat text-xs text-[#999] mt-0.5 line-clamp-2">
          {badge.description}
        </p>
      </div>

      {/* Type tag */}
      <span
        className={`text-xs font-montserrat font-medium px-2 py-0.5 rounded-full ${
          unlocked
            ? "bg-[#e5ebff] text-[#0027b2]"
            : "bg-[#f0f0f0] text-[#999]"
        }`}
      >
        {badge.type}
      </span>

      {/* Unlock date */}
      {unlocked && badge.unlocked_at && (
        <p className="font-montserrat text-[11px] text-[#bbb]">
          {new Date(badge.unlocked_at).toLocaleDateString()}
        </p>
      )}
    </div>
  );
}

/* ── Skeleton ── */
function AchievementsSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-9 w-48" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      <div>
        <Skeleton className="h-6 w-44 mb-5" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
