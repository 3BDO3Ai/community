"use client";

import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAcademicRecords,
  useStudentBadges,
  useBatteryStats,
  useStudentCourses,
  useCoinsTicketsHistory,
  useConvertCoinsToTickets,
  useStarsHistory,
  useStudentContentStreak,
  useStudentPoints,
  useStudentProfile,
} from "@/hooks/student/useStudentDashboard";
import { getCourseDetails } from "@/services/public/course.api";
import { getStudentTaskContent } from "@/services/student/student-content.api";
import type {
  AcademicCertificate,
  AcademicRecord,
  BadgeEntry,
  BatteryParallelStats,
} from "@/types/student/dashboard.types";

/* ────────────────────────────────────────────────────────────── */
/*  Icon mapping                                                   */
/* ────────────────────────────────────────────────────────────── */

function toAchievementIconPath(fileName: string) {
  return `/icons/achievements/${encodeURIComponent(fileName)}`;
}

const ACHIEVEMENT_ICONS = {
  dollar: toAchievementIconPath("Dollar Value.svg"),
  streak: toAchievementIconPath("streak.svg"),
  star: toAchievementIconPath("Star.svg"),
  starsGroup: toAchievementIconPath("Group_Stars.svg"),
  ticket: toAchievementIconPath("ticket.svg"),
  coin: toAchievementIconPath("point.svg"),
  batteryBeginner: toAchievementIconPath("Battery_Beginner.svg"),
  batteryIntermediate: toAchievementIconPath("Battery_Intermediate.svg"),
  batteryAdvanced: toAchievementIconPath("Battery_Advanced.svg"),
  commitmentOpen: toAchievementIconPath("Commitment Badge.svg"),
  commitmentClosed: toAchievementIconPath("Commitment Badge_Closed.svg"),
  challengeOpen: toAchievementIconPath("Challenge Badge.svg"),
  challengeClosed: toAchievementIconPath("Challenge Badge_Closed.svg"),
  topicOpen: toAchievementIconPath("Topic Completion Badge.svg"),
  topicClosed: toAchievementIconPath("Topic Completion Badge_Closed.svg"),
  certificate: "/icons/achievements/Certificate.svg",
  batteryBeginnerBadge: toAchievementIconPath("Battery_Beginner_Badge.svg"),
  batteryIntermediateBadge: toAchievementIconPath("Battery_Intermediate_Badge.svg"),
  batteryAdvancedBadge: toAchievementIconPath("Battery_Advanced_Badge.svg"),
  batteryEmpty: toAchievementIconPath("Battery_Empty.svg"),
} as const;

function AchievementIcon({
  src,
  alt,
  width,
  height,
  className = "object-contain",
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
}) {
  return <Image src={src} alt={alt} width={width} height={height} className={className} />;
}

function getBadgeIcon(title: string, locked: boolean) {
  const normalized = title.toLowerCase();

  if (normalized.includes("commitment")) {
    return locked ? ACHIEVEMENT_ICONS.commitmentClosed : ACHIEVEMENT_ICONS.commitmentOpen;
  }
  if (normalized.includes("challenge")) {
    return locked ? ACHIEVEMENT_ICONS.challengeClosed : ACHIEVEMENT_ICONS.challengeOpen;
  }
  if (normalized.includes("topic")) {
    return locked ? ACHIEVEMENT_ICONS.topicClosed : ACHIEVEMENT_ICONS.topicOpen;
  }
  if (normalized.includes("battery") && normalized.includes("beginner")) {
    return locked ? ACHIEVEMENT_ICONS.batteryEmpty : ACHIEVEMENT_ICONS.batteryBeginnerBadge;
  }
  if (normalized.includes("battery") && normalized.includes("intermediate")) {
    return locked ? ACHIEVEMENT_ICONS.batteryEmpty : ACHIEVEMENT_ICONS.batteryIntermediateBadge;
  }
  if (normalized.includes("battery") && normalized.includes("advanced")) {
    return locked ? ACHIEVEMENT_ICONS.batteryEmpty : ACHIEVEMENT_ICONS.batteryAdvancedBadge;
  }

  return locked ? ACHIEVEMENT_ICONS.challengeClosed : ACHIEVEMENT_ICONS.challengeOpen;
}

function getBadgeImageSrc(badge: BadgeEntry, locked: boolean) {
  return badge.image || getBadgeIcon(badge.title, locked);
}

function formatBadgeCondition(badge: BadgeEntry) {
  if (!badge.condition) {
    return badge.description;
  }

  const from = badge.condition.from;
  const to = badge.condition.to;

  if (!from && !to) {
    return badge.description;
  }

  if (from === to) {
    return `${badge.description} (${from})`;
  }

  return `${badge.description} (${from} - ${to})`;
}

function formatBadgeProgress(badge: BadgeEntry) {
  const progress = Math.max(0, Math.min(100, Number(badge.progress ?? 0)));
  return `${progress}% unlocked`;
}

/** Dollar-bill / market-value icon (56 × 56) — pure inline SVG. */
function FigmaDollar() {
  return (
    <AchievementIcon src={ACHIEVEMENT_ICONS.dollar} alt="Dollar value" width={56} height={56} />
  );
}

/** Flame icon — large (32 × 45) or small (22 × 30). Pure inline SVG. */
function FigmaFlame({ large = false }: { large?: boolean }) {
  return (
    <AchievementIcon
      src={ACHIEVEMENT_ICONS.streak}
      alt="Streak"
      width={large ? 32 : 22}
      height={large ? 45 : 30}
    />
  );
}

/** Star icon — 30 px (pill) or 24 px (history row). Pure inline SVG. */
function FigmaStar({ size = 30 }: { size?: 30 | 24 }) {
  return (
    <AchievementIcon src={ACHIEVEMENT_ICONS.star} alt="Star" width={size} height={size} />
  );
}

/** Coin icon — 30 px or 24 px. Pure inline SVG. */
function FigmaCoin({ size = 30 }: { size?: 30 | 24 }) {
  return (
    <AchievementIcon src={ACHIEVEMENT_ICONS.coin} alt="Coin" width={size} height={size} />
  );
}

/** Battery level icon — pure inline SVG. Colour + fill varies by level. */
function FigmaBattery({
  level,
  size = 44,
}: {
  level: "beginner" | "intermediate" | "advanced" | "expert";
  size?: number;
}) {
  const iconMap: Record<"beginner" | "intermediate" | "advanced" | "expert", string> = {
    beginner: ACHIEVEMENT_ICONS.batteryBeginner,
    intermediate: ACHIEVEMENT_ICONS.batteryIntermediate,
    advanced: ACHIEVEMENT_ICONS.batteryAdvanced,
    expert: ACHIEVEMENT_ICONS.batteryAdvanced,
  };
  return (
    <AchievementIcon src={iconMap[level]} alt={`${level} battery`} width={size} height={size} />
  );
}

/** Ticket / voucher icon (38 × 17) — pure inline SVG. */
function FigmaTicket() {
  return (
    <AchievementIcon src={ACHIEVEMENT_ICONS.ticket} alt="Ticket" width={38} height={17} />
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Progress bar helper                                           */
/* ────────────────────────────────────────────────────────────── */
function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="w-full h-3 rounded-full bg-[#f0f0f0] overflow-hidden">
      <div
        className="h-full rounded-full bg-[#ff7f24] transition-all duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Card wrapper                                                  */
/* ────────────────────────────────────────────────────────────── */
function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-white rounded-2xl border border-[#e6e6e6] ${className}`}>
      {children}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Pill / count chip                                              */
/* ────────────────────────────────────────────────────────────── */
function Pill({
  children,
  color = "orange",
}: {
  children: React.ReactNode;
  color?: "orange" | "gold" | "blue" | "gray";
}) {
  const styles: Record<string, string> = {
    orange: "bg-[#fff0e5] text-[#ff7f24]",
    gold: "bg-[#fff8e0] text-[#e6a817]",
    blue: "bg-[#e5ebff] text-[#0027b2]",
    gray: "bg-[#f2f2f2] text-[#666]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-montserrat font-semibold text-sm ${styles[color]}`}
    >
      {children}
    </span>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Section Heading                                               */
/* ────────────────────────────────────────────────────────────── */
function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-montserrat font-bold text-lg text-[#0d0d0d] leading-snug">
      {children}
    </h3>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Left column – Stat mini-cards                                */
/* ────────────────────────────────────────────────────────────── */
function MarketValueCard({ coins }: { coins: number }) {
  const dollarValue = (coins * 10).toFixed(0);
  return (
    <Card className="p-5 flex items-center gap-4">
      <div className="size-14 rounded-full bg-[#d7ffeb] flex items-center justify-center shrink-0">
        <FigmaDollar />
      </div>
      <div>
        <p className="font-montserrat text-xs text-[#999] leading-none mb-1">
          Total Market Value
        </p>
        <p className="font-montserrat font-bold text-2xl text-[#0d0d0d] leading-tight">
          ${dollarValue}
        </p>
        <p className="font-montserrat text-[11px] text-[#bbb] mt-0.5">
          Estimated skill market value
        </p>
      </div>
    </Card>
  );
}

function CurrentStreakCard({ days }: { days: number }) {
  return (
    <Card className="p-5 flex items-center gap-4">
      <div className="size-14 rounded-full bg-[#fff0e5] flex items-center justify-center shrink-0">
        <FigmaFlame large />
      </div>
      <div>
        <p className="font-montserrat text-xs text-[#999] leading-none mb-1">
          Current Streak
        </p>
        <p className="font-montserrat font-bold text-2xl leading-tight" style={{ color: "#d33d3d" }}>
          {days} Days
        </p>
      </div>
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Streak Progress Card                                          */
/* ────────────────────────────────────────────────────────────── */
function StreakProgressCard({
  current,
  goal,
}: {
  current: number;
  goal: number;
}) {
  const remaining = Math.max(0, goal - current);
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-5">
        <FigmaFlame />
        <SectionHeading>Streak Progress</SectionHeading>
      </div>
      <div className="bg-[#f5f8ff] rounded-3xl p-5 space-y-3">
        <p className="font-montserrat text-sm font-semibold text-[#0d0d0d]">
          {current} / {goal} Days{" "}
          <span className="font-normal text-[#999]">(Boost Milestone)</span>
        </p>
        <ProgressBar value={current} max={goal} />
        {remaining > 0 ? (
          <p className="font-montserrat text-xs text-[#999]">
            {remaining} more day{remaining !== 1 ? "s" : ""} to unlock +30
            points and a badge
          </p>
        ) : (
          <p className="font-montserrat text-xs text-[#11a75c] font-semibold">
            🎉 Milestone reached! Claim your badge.
          </p>
        )}
      </div>
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Earned + Locked Badges — unified card (Figma)                */
/* ────────────────────────────────────────────────────────────── */
function BadgesCard({
  earnedBadges,
  lockedBadges,
  earnedCount,
  lockedCount,
}: {
  earnedBadges: BadgeEntry[];
  lockedBadges: BadgeEntry[];
  earnedCount: number;
  lockedCount: number;
}) {
  return (
    <Card className="p-6">
      {/* ── Earned section ── */}
      <div className="flex items-center gap-3 mb-5">
        <SectionHeading>Earned Badges</SectionHeading>
        {earnedCount > 0 && <Pill color="blue">{earnedCount}</Pill>}
      </div>

      {earnedBadges.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 gap-3 rounded-xl border border-dashed border-[#ddd]">
          <AchievementIcon src={ACHIEVEMENT_ICONS.challengeClosed} alt="No badges" width={40} height={40} />
          <p className="font-montserrat text-sm text-[#aaa] text-center">
            No badges earned yet — keep learning!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4 max-h-64 overflow-y-auto pr-1">
          {earnedBadges.map((badge) => (
            <div key={badge.id} className="flex flex-col items-center gap-3 rounded-2xl bg-[#f8fbff] p-4 text-center">
              <div className="relative h-24 w-24 overflow-hidden rounded-2xl">
                <Image
                  src={getBadgeImageSrc(badge, false)}
                  alt={badge.title}
                  fill
                  className="object-contain"
                  unoptimized={badge.image.endsWith(".svg")}
                />
              </div>
              <p className="font-montserrat text-sm font-semibold text-[#0d0d0d]">
                {badge.title}
              </p>
              <p className="line-clamp-2 font-montserrat text-xs text-[#6b7280]">
                {badge.description}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ── Divider ── */}
      <div className="border-t border-[#f0f0f0] my-6" />

      {/* ── Locked section ── */}
      <div className="flex items-center gap-2 mb-5">
        <AchievementIcon src={ACHIEVEMENT_ICONS.challengeClosed} alt="Locked" width={16} height={16} />
        <SectionHeading>Locked Badges</SectionHeading>
        {lockedCount > 0 && <Pill color="gray">{lockedCount}</Pill>}
      </div>

      {lockedBadges.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 gap-2 rounded-xl border border-dashed border-[#ddd]">
          <AchievementIcon src={ACHIEVEMENT_ICONS.challengeClosed} alt="No locked badges" width={40} height={40} />
          <p className="font-montserrat text-sm text-[#aaa] text-center">
            No locked badges remaining.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 max-h-80 overflow-y-auto pr-1">
          {lockedBadges.map((badge) => (
            <div key={badge.id} className="flex h-full flex-col rounded-xl bg-[#f5f8ff] p-4">
              <div className="mb-4 flex items-start gap-3">
                <div className="relative h-[67px] w-[65px] shrink-0">
                  <Image
                    src={getBadgeImageSrc(badge, true)}
                    alt={badge.title}
                    fill
                    className="object-contain"
                    unoptimized={badge.image.endsWith(".svg")}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-montserrat text-[17px] font-semibold leading-6 text-[#050c0d]">
                    {badge.title}
                  </p>
                  <p className="mt-1 line-clamp-2 font-montserrat text-sm leading-5 text-[#4a5568]">
                    {formatBadgeCondition(badge)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

type AchievementCertificate = {
  id: number;
  courseTitle: string;
  downloadUrl: string;
  issuedAt: number;
};

function mapAcademicCertificates(records: AcademicRecord[]): AchievementCertificate[] {
  return records.flatMap((record) =>
    (record.certificates ?? []).map((cert: AcademicCertificate) => ({
      id: cert.id,
      courseTitle: record.course_title,
      downloadUrl: cert.download_url,
      issuedAt: cert.issued_date,
    }))
  );
}

function formatUnixDate(timestamp: number): string {
  if (!timestamp) return "-";
  return new Date(timestamp * 1000).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/* ────────────────────────────────────────────────────────────── */
/*  Your Certificates Card                                        */
/* ────────────────────────────────────────────────────────────── */
function CertificatesCard({
  certificates,
  isLoading,
}: {
  certificates: AchievementCertificate[];
  isLoading: boolean;
}) {
  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="font-montserrat font-bold text-[20px] leading-[30px] text-[#050c0d]">
          Your Certificates
        </h3>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl w-full" />
          ))}
        </div>
      ) : certificates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 gap-3 rounded-xl border border-dashed border-[#ddd]">
          <AchievementIcon src={ACHIEVEMENT_ICONS.starsGroup} alt="No certificates" width={40} height={40} />
          <p className="font-montserrat text-sm text-[#aaa] text-center">
            No certificates earned yet.
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="bg-[#f5f8ff] rounded-xl p-4 flex items-center gap-[18px]"
            >
              <div className="w-12 h-16 rounded-md shrink-0 overflow-hidden relative">
                <Image src={ACHIEVEMENT_ICONS.certificate} alt="Certificate" fill className="object-contain" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-montserrat font-semibold text-base leading-6 text-[#050c0d] truncate">
                  {cert.courseTitle}
                </p>
                <p className="font-montserrat font-medium text-sm leading-5 text-[#8795a9] mt-1">
                  Completed: {formatUnixDate(cert.issuedAt)}
                </p>
              </div>
              {cert.downloadUrl && (
                <a
                  href={cert.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 h-10 min-w-[92px] px-4 rounded-xl bg-[#ff7f24] hover:bg-[#e56d0f] text-white font-montserrat font-semibold text-[16px] leading-6 inline-flex items-center justify-center transition-colors"
                >
                  View
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Stars History Card (right column)                            */
/* ────────────────────────────────────────────────────────────── */

interface StarTransaction {
  id: number;
  label: string;
  delta: number;
}

function StarsHistoryCard({
  stars,
  history,
}: {
  stars: number;
  history: StarTransaction[];
}) {
  return (
    <Card className="p-6">
      <div className="mb-5">
        <span
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-montserrat font-semibold text-sm"
          style={{ backgroundColor: "rgba(255,229,42,0.15)", color: "#b89200" }}
        >
          <FigmaStar size={30} />
          {stars} Stars
        </span>
      </div>
      <SectionHeading>Stars History</SectionHeading>
      <div className="mt-4">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 gap-2 rounded-xl border border-dashed border-[#ddd]">
            <FigmaStar size={30} />
            <p className="font-montserrat text-xs text-[#aaa]">
              No star history available yet.
            </p>
          </div>
        ) : (
          <div className="bg-[#f5f8ff] rounded-xl overflow-hidden max-h-64 overflow-y-auto">
            <ul className="divide-y divide-[#edf0ff]">
              {history.map((item) => (
                <li key={item.id} className="flex items-center justify-between px-4 py-3">
                  <span className="font-montserrat text-sm text-[#0d0d0d] leading-snug">
                    {item.label}
                  </span>
                  <span
                    className="flex items-center gap-1 font-montserrat font-semibold text-sm shrink-0 ml-2"
                    style={{ color: item.delta >= 0 ? "#ffce00" : "#ff383c" }}
                  >
                    {item.delta >= 0 ? `+${item.delta}` : item.delta}
                    <FigmaStar size={24} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Coins Card (right column)                                     */
/* ────────────────────────────────────────────────────────────── */

interface CoinTransaction {
  id: number;
  label: string;
  delta: number;
}

function CoinsCard({
  coins,
  tickets,
  conversionRate,
  history,
  isPending,
  onConvert,
}: {
  coins: number;
  tickets: number;
  conversionRate: number;
  history: CoinTransaction[];
  isPending: boolean;
  onConvert: () => void;
}) {
  return (
    <Card className="p-6 space-y-5">
      <div className="flex items-center gap-3 flex-wrap">
        <span
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-montserrat font-semibold text-sm"
          style={{ backgroundColor: "rgba(251,180,42,0.12)", color: "#9a7000" }}
        >
          <FigmaCoin size={30} />
          {coins} Coins
        </span>
        <span
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-montserrat font-semibold text-sm"
          style={{ backgroundColor: "rgba(255,127,36,0.10)", color: "#c95e00" }}
        >
          <FigmaTicket />
          {tickets} Tickets
        </span>
      </div>

      <div>
        <SectionHeading>Coins Tickets History</SectionHeading>
        <div className="mt-4">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 gap-2 rounded-xl border border-dashed border-[#ddd]">
              <FigmaCoin size={30} />
              <p className="font-montserrat text-xs text-[#aaa]">
                No coin history available yet.
              </p>
            </div>
          ) : (
            <div className="bg-[#f5f8ff] rounded-[14px] overflow-hidden max-h-72 overflow-y-auto">
              <ul className="divide-y divide-[#edf0ff]">
                {history.map((item) => (
                  <li key={item.id} className="flex items-center justify-between px-4 py-3">
                    <span className="font-montserrat text-sm text-[#0d0d0d]">
                      {item.label}
                    </span>
                    <span
                      className="flex items-center gap-1 font-montserrat font-semibold text-sm shrink-0 ml-2"
                      style={{ color: item.delta >= 0 ? "#db8d24" : "#ff383c" }}
                    >
                      {item.delta >= 0 ? `+${item.delta}` : item.delta}
                      <FigmaCoin size={24} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Convert section */}
      <div className="bg-[#f5f8ff] rounded-xl px-4 py-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-montserrat font-semibold text-[#0d0d0d]">
          <span className="flex items-center gap-1">
            {conversionRate} <FigmaCoin size={24} />
          </span>
          <span className="text-[#999]">=</span>
          <span className="flex items-center gap-1">
            1 <FigmaTicket />
          </span>
        </div>
        <h4 className="font-montserrat font-bold text-base text-[#0d0d0d]">
          Convert Coins to Ticket
        </h4>
        <p className="font-montserrat text-sm text-[#666] leading-relaxed">
          Exchange your collected coins to unlock tickets. Every {conversionRate} coins give
          you 1 ticket for exclusive rewards and invites.
        </p>
        <button
          disabled={coins < conversionRate || isPending}
          onClick={onConvert}
          className="w-full py-2.5 rounded-xl bg-[#ff7f24] hover:bg-[#e56d0f] disabled:opacity-40 disabled:cursor-not-allowed text-white font-montserrat font-semibold text-sm transition-colors flex items-center justify-center gap-2"
        >
          <AchievementIcon src={ACHIEVEMENT_ICONS.coin} alt="Convert" width={16} height={16} className="object-contain invert" />
          {isPending ? "Converting..." : "Convert"}
        </button>
      </div>
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Battery Level Card (right column)                            */
/* ────────────────────────────────────────────────────────────── */

const PARALLEL_LEVELS = [
  { key: "beginner"     as const, label: "Beginner",     color: "#ea8032", bg: "rgba(234,128,50,0.12)",  icon: "beginner"     as const },
  { key: "intermediate" as const, label: "Intermediate", color: "#f4bb19", bg: "rgba(244,187,25,0.15)", icon: "intermediate" as const },
  { key: "advanced"     as const, label: "Advanced",     color: "#0027b2", bg: "rgba(0,39,178,0.10)",   icon: "advanced"     as const },
] as const;

function BatteryLevelCard({ stats }: { stats?: BatteryParallelStats }) {
  return (
    <Card className="p-6 space-y-5">
      <SectionHeading>Your Battery Levels</SectionHeading>
      <p className="font-montserrat text-xs text-[#999] -mt-2">
        All three levels advance in parallel based on completed tasks.
      </p>

      <div className="space-y-3">
        {PARALLEL_LEVELS.map(({ key, label, color, bg, icon }) => {
          const stat = stats?.[key];
          const pct = stat?.percentage ?? 0;
          const completed = stat?.completed_tasks ?? 0;
          const total = stat?.total_tasks ?? 0;
          const remaining = stat?.tasks_remaining ?? 0;
          const isDone = pct >= 100;

          return (
            <div key={key} className="bg-[#f5f8ff] rounded-xl p-4 space-y-2.5">
              {/* Row 1: icon + label + % pill */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FigmaBattery level={icon} size={18} />
                  <span className="font-montserrat font-bold text-sm" style={{ color }}>
                    {label}
                  </span>
                </div>
                <span
                  className="px-2.5 py-0.5 rounded-full font-montserrat font-semibold text-xs"
                  style={{ backgroundColor: bg, color }}
                >
                  {pct}%
                </span>
              </div>

              {/* Row 2: task count */}
              <p className="font-montserrat text-xs font-semibold text-[#0d0d0d]">
                {completed} / {total > 0 ? total : "?"} Tasks Completed
              </p>

              {/* Progress bar */}
              <ProgressBar value={completed} max={total || 1} />

              {/* Status message */}
              {isDone ? (
                <p className="font-montserrat text-xs text-[#11a75c] font-semibold">
                  ✓ Level Complete!
                </p>
              ) : (
                <p className="font-montserrat text-xs text-[#999]">
                  {remaining} more task{remaining !== 1 ? "s" : ""} remaining
                </p>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Skeleton                                                      */
/* ────────────────────────────────────────────────────────────── */
function AchievementsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-44 rounded-2xl" />
      </div>
      <div className="space-y-5">
        <Skeleton className="h-52 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Main View                                                     */
/* ────────────────────────────────────────────────────────────── */
export default function AchievementsView() {
  const { data: coursesData } = useStudentCourses(1);
  const { data: badgesData, isLoading: badgesLoading } = useStudentBadges();
  const { data: batteryStats } = useBatteryStats();
  const { data: coinsTicketsData, isLoading: coinsHistoryLoading } = useCoinsTicketsHistory();
  const { data: starsHistoryData, isLoading: starsHistoryLoading } = useStarsHistory();
  const { data: pointsData, isLoading: pointsLoading } = useStudentPoints();
  const { data: streakData, isLoading: streakLoading } = useStudentContentStreak();
  const { data: academicRecords, isLoading: academicLoading } = useAcademicRecords();
  const { data: profile, isLoading: profileLoading } = useStudentProfile();
  const convertMutation = useConvertCoinsToTickets();

  const activeCourseId =
    coursesData?.courses?.find((course) => !course.is_completed)?.id ??
    coursesData?.courses?.[0]?.id ??
    null;

  const { data: starsFromCurrentTask } = useQuery({
    queryKey: ["student", "dashboard", "stars", "current-task", activeCourseId],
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

  if (
    badgesLoading ||
    profileLoading ||
    pointsLoading ||
    streakLoading ||
    academicLoading ||
    coinsHistoryLoading ||
    starsHistoryLoading
  ) {
    return <AchievementsSkeleton />;
  }

  const unlockedBadges = badgesData?.earned ?? badgesData?.unlocked ?? [];
  const lockedBadges = badgesData?.locked ?? [];
  const certificates = mapAcademicCertificates(academicRecords?.academic_records ?? []);
  // Economy coins/tickets come from coins-tickets-history; student_points is for market value
  const coinBalance = coinsTicketsData?.coin_balance ?? profile?.coins ?? 0;
  const tickets = coinsTicketsData?.ticket_balance ?? 0;
  const conversionRate = coinsTicketsData?.conversion_rate ?? 3;
  const learningPoints = pointsData?.points ?? coinBalance;
  const stars = starsFromCurrentTask ?? starsHistoryData?.total_stars ?? profile?.badges_count ?? 0;
  const streakDays = streakData?.streak ?? 0;
  const streakGoal = 10;
  const starsTransactions =
    starsHistoryData?.transactions.map((txn) => ({
      id: txn.id,
      label: txn.reason,
      delta: txn.type === "lost" ? -Math.abs(txn.amount) : txn.amount,
    })) ?? [];
  const coinTransactions =
    coinsTicketsData?.coin_transactions.map((txn) => ({
      id: txn.id,
      label: txn.reason || txn.source,
      delta: txn.type === "spent" ? -Math.abs(txn.amount) : txn.amount,
    })) ?? [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {/* ── LEFT COLUMN ── */}
      <div className="space-y-5 min-w-0">
        {/* Stat mini-cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <MarketValueCard coins={learningPoints} />
          <CurrentStreakCard days={streakDays} />
        </div>

        {/* Streak progress */}
        <StreakProgressCard current={streakDays} goal={streakGoal} />

        {/* Earned + Locked badges (unified card) */}
        <BadgesCard
          earnedBadges={unlockedBadges}
          lockedBadges={lockedBadges}
          earnedCount={badgesData?.statistics.total_earned ?? unlockedBadges.length}
          lockedCount={badgesData?.statistics.total_locked ?? lockedBadges.length}
        />

        {/* Certificates */}
        <CertificatesCard certificates={certificates} isLoading={academicLoading} />
      </div>

      {/* ── RIGHT COLUMN ── */}
      <div className="space-y-5">
        <StarsHistoryCard stars={stars} history={starsTransactions} />
        <CoinsCard
          coins={coinBalance}
          tickets={tickets}
          conversionRate={conversionRate}
          history={coinTransactions}
          isPending={convertMutation.isPending}
          onConvert={() => convertMutation.mutate({ coins_amount: conversionRate })}
        />
        <BatteryLevelCard stats={batteryStats} />
      </div>
    </div>
  );
}
