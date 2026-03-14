"use client"

import { useTranslations } from "next-intl"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import * as React from "react"
import { useTaskPreview } from "./task-preview-context"
import StarEarnedBadge from "./star-earned-badge"
import CoinsEarnedBadge from "./coins-earned-badge"
import { useStudentPoints } from "@/hooks/student/useStudentDashboard"

export default function ProgressBar() {
  const t = useTranslations("taskPreview")
  const { data, totalProgress } = useTaskPreview()

  const milestones = data?.milestones ?? []
  const totalMilestones = milestones.length
  const stars = Number(data?.studentStars ?? 0)
  const { data: pointsData } = useStudentPoints()
  const coins = Number(pointsData?.points ?? 0)

  return (
    <div
      className={cn(
        "w-full px-8 py-5",
        "bg-gradient-to-r from-white via-slate-50/50 to-white",
        "border-b border-slate-100"
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          {/* <div
            className={cn(
              "h-10 w-10 rounded-xl",
              "bg-gradient-to-br from-primary/10 to-primary/5",
              "border border-primary/20",
              "flex items-center justify-center",
              "shadow-sm"
            )}
          >
            <Trophy className="h-5 w-5 text-primary" />
          </div> */}
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#007BFF]">
                {totalProgress}%
              </span>
              <span className="text-sm font-medium text-muted-foreground">
                {t("complete")}
              </span>
            </div>
            {/* <p className="text-xs text-muted-foreground/70">
              {totalProgress < 100 ? t("keepGoing") : t("congratulations")}
            </p> */}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <CoinsEarnedBadge coins={coins} />
          <StarEarnedBadge stars={stars} />
        </div>
      </div>

      <div className="relative">
        <Progress
          value={totalProgress}
          className={cn(
            "h-6.25 rounded-full",
            "bg-slate-100",
            "[&>div]:bg-[#007BFF]",
            "[&>div]:shadow-[0_2px_8px_-2px_rgba(var(--primary),0.5)]",
            "[&>div]:rounded-full",
            "[&>div]:transition-all [&>div]:duration-300"
          )}
        />
        {totalMilestones > 1 && (
          <div className="absolute inset-0 flex items-center pointer-events-none">
            {milestones.slice(1).map((_, idx) => {
              // const position = ((idx + 1) / totalMilestones) * 100
              return (
                <div key={idx}></div>
                // <div
                //   key={idx}
                //   className={cn(
                //     "absolute h-6.5 w-1 rounded-full transition-colors",
                //     position <= totalProgress ? "bg-primary/30" : "bg-slate-200"
                //   )}
                //   style={{
                //     left: `${position}%`,
                //     transform: "translateX(-50%)"
                //   }}
                // />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
