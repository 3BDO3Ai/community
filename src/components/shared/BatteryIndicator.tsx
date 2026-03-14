"use client";

import Image from "next/image";

import type { BatteryLevelStats } from "@/types/student/dashboard.types";

type BatteryLevel = "beginner" | "intermediate" | "advanced";

interface BatteryIndicatorProps {
  level: BatteryLevel;
  levelData?: BatteryLevelStats;
  size?: "sm" | "md";
  percentage?: number;
}

const LEVEL_CONFIG: Record<
  BatteryLevel,
  { label: string; color: string; bg: string; icon: string }
> = {
  beginner: {
    label: "Beginner",
    color: "#ea8032",
    bg: "rgba(234,128,50,0.10)",
    icon: "/icons/achievements/Battery_Beginner.svg",
  },
  intermediate: {
    label: "Intermediate",
    color: "#f4bb19",
    bg: "rgba(244,187,25,0.12)",
    icon: "/icons/achievements/Battery_Intermediate.svg",
  },
  advanced: {
    label: "Advanced",
    color: "#0027b2",
    bg: "rgba(0,39,178,0.08)",
    icon: "/icons/achievements/Battery_Advanced.svg",
  },
};

export default function BatteryIndicator({
  level,
  levelData,
  size = "sm",
  percentage,
}: BatteryIndicatorProps) {
  const cfg = LEVEL_CONFIG[level];
  const pct =
    levelData?.percentage ?? Math.min(100, Math.max(0, Math.round(percentage ?? 0)));
  const iconPath = cfg.icon;
  const w = size === "sm" ? 15 : 24;
  const h = size === "sm" ? 15 : 24;

  return (
    <div className="relative group flex items-center justify-center flex-shrink-0">
      <Image src={iconPath} alt={`${cfg.label} ${pct}%`} width={w} height={h} />

      {/* Hover popover */}
      <div
        className="pointer-events-none absolute top-full right-0 mt-2 z-50
                   w-44 opacity-0 invisible translate-y-1
                   group-hover:opacity-100 group-hover:visible group-hover:translate-y-0
                   transition-all duration-200"
      >
        <div className="rounded-xl shadow-lg border border-[#e8edf8] bg-white p-3 space-y-2">
          <div className="flex items-center gap-2">
            <Image
              src={cfg.icon}
              alt={cfg.label}
              width={18}
              height={18}
            />
            <span className="font-montserrat font-bold text-xs" style={{ color: cfg.color }}>
              {cfg.label}
            </span>
            <span
              className="ml-auto rounded-full px-2 py-0.5 font-montserrat font-semibold text-[10px]"
              style={{ backgroundColor: cfg.bg, color: cfg.color }}
            >
              {pct}%
            </span>
          </div>
          <p className="font-montserrat text-[10px] text-[#666]">
            Level: <span className="font-semibold" style={{ color: cfg.color }}>{cfg.label}</span>
          </p>
          <div className="w-full h-1.5 rounded-full bg-[#f0f0f0] overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${pct}%`, backgroundColor: cfg.color }}
            />
          </div>
          {levelData && (
            <div className="flex items-center justify-between">
              <span className="font-montserrat text-[10px] text-[#888]">
                {levelData.completed_tasks}/{levelData.total_tasks} tasks
              </span>
              {levelData.tasks_remaining > 0 ? (
                <span className="font-montserrat text-[10px] text-[#aaa]">
                  {levelData.tasks_remaining} left
                </span>
              ) : (
                <span className="font-montserrat text-[10px] font-semibold text-[#11a75c]">
                  ✓ Complete
                </span>
              )}
            </div>
          )}
        </div>
        <div className="absolute -top-1.5 right-2 w-3 h-3 rotate-45 bg-white border-l border-t border-[#e8edf8]" />
      </div>
    </div>
  );
}
