"use client"

import * as React from "react"
import { useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"
import { useTaskPreview } from "./task-preview-context"
import SlideRenderer from "./slides/slide-renderer"
import { SafeHtml } from "@/lib/safeHtml"

export default function CourseContent() {
  const t = useTranslations("taskPreview")
  const {
    currentMilestone,
    currentSlide,
    goToNextSlide,
    goToPrevSlide,
    canGoNext,
    canGoPrev
  } = useTaskPreview()

  const locale = useLocale()
  const isRTL = locale === "ar"

  if (!currentMilestone || !currentSlide) {
    return (
      <div className="flex-1 flex items-center justify-center px-8 py-8">
        <div className="text-center text-slate-500">
          <p className="text-lg font-medium">{t("noContentAvailable")}</p>
          <p className="text-sm">{t("loadTaskData")}</p>
        </div>
      </div>
    )
  }

  const isGoalsMilestone = currentMilestone.milestone_type === "goals"
  const isPracticeMilestone = currentMilestone.milestone_type === "standard"
  const isPracticeTask1 = currentSlide.slide_type === "practice_task_1"
  
  const getMilestoneTitle = () => {
    if (isGoalsMilestone) return t("goalsMilestoneTitle")
    
    const milestoneNames = [
      "Foundation",
      "The Task",
      "Input Collection",
      "Task Processing",
      "Practice"
    ]
    
    // Find the actual milestone index (excluding goals)
    const { milestones, currentMilestoneIndex } = useTaskPreview()
    const hasGoals = milestones[0]?.milestone_type === "goals"
    const actualIndex = hasGoals ? currentMilestoneIndex - 1 : currentMilestoneIndex
    
    return milestoneNames[actualIndex] || currentMilestone.title
  }
  
  const milestoneTitle = getMilestoneTitle()

  return (
    <div className="flex-1 flex flex-col px-8 py-8">
      <div className="flex items-start justify-between gap-4 mb-2">
        <div>
          <h1 className="text-lg font-semibold text-black md:text-4xl">
            {milestoneTitle}
          </h1>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <SlideRenderer slide={currentSlide} />
      </div>

      <div className="mt-5 text-lg sm:text-xl md:text-2xl leading-relaxed">
        <SafeHtml html={currentSlide.description} />
      </div>
      <div className="mt-8 flex items-center justify-between">
        {/* PREVIOUS */}
        <Button
          variant="outline"
          onClick={goToPrevSlide}
          disabled={!canGoPrev}
          className={cn(
            "w-[156px] h-[56px]",
            "px-8 py-2 gap-2",
            "rounded-xl border border-slate-200 bg-white",
            "hover:bg-slate-50 transition-all duration-200",
            "disabled:opacity-50",
            "shadow-[0_-4px_0_0_#E2E2E280_inset]"
          )}
        >
          {isRTL ? <>{t("previous")}</> : <>{t("previous")}</>}
        </Button>

        {/* NEXT */}
        <Button
          onClick={goToNextSlide}
          disabled={!canGoNext}
          className={cn(
            "w-[156px] h-[56px]",
            "px-8 py-2 gap-2",
            "rounded-xl border border-slate-200 bg-white",
            "hover:bg-slate-50 transition-all duration-200",
            "disabled:opacity-50 text-black",
            "shadow-[0_-4px_0_0_#E2E2E280_inset]"
          )}
        >
          {canGoNext
            ? isPracticeMilestone && isPracticeTask1
              ? t("showAnswer")
              : t("next")
            : t("complete")}
        </Button>
      </div>
    </div>
  )
}
