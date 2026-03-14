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
    data,
    setData,
    currentMilestone,
    currentSlide,
    currentMilestoneIndex,
    currentSlideIndex,
    goToNextSlide,
    goToPrevSlide,
    canGoNext,
    canGoPrev,
    markCompleted,
  } = useTaskPreview()

  const locale = useLocale()
  const isRTL = locale === "ar"

  // ── Question answers cache: key = "milestoneIdx-slideIdx" ──────────────────
  const isQuestionSlide = currentSlide?.slide_type === "question"
  type QuestionAnswer = { selectedChoice: number | null; showResult: boolean }
  const [questionCache, setQuestionCache] = React.useState<Map<string, QuestionAnswer>>(
    () => new Map()
  )

  const slideKey = `${currentMilestoneIndex}-${currentSlideIndex}`
  const cachedAnswer = questionCache.get(slideKey) ?? { selectedChoice: null, showResult: false }
  const questionSelectedChoice = cachedAnswer.selectedChoice
  const questionShowResult = cachedAnswer.showResult

  const updateQuestionCache = React.useCallback(
    (patch: Partial<QuestionAnswer>) => {
      setQuestionCache(prev => {
        const next = new Map(prev)
        const current = next.get(slideKey) ?? { selectedChoice: null, showResult: false }
        next.set(slideKey, { ...current, ...patch })
        return next
      })
    },
    [slideKey]
  )

  if (!currentMilestone || !currentSlide) {
    // Milestone exists but has no slides — show skip UI
    const emptyTitle = currentMilestone
      ? currentMilestone.milestone_type === "goals"
        ? t("goalsMilestoneTitle")
        : (currentMilestone.title || "")
      : ""

    return (
      <div className="flex-1 flex flex-col px-8 py-6">
        {emptyTitle && (
          <h1 className="text-lg font-semibold text-black md:text-4xl mb-6">
            {emptyTitle}
          </h1>
        )}

        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-slate-400 space-y-2">
            <p className="text-base font-medium">{t("noContentAvailable")}</p>
            <p className="text-sm">{t("noSlidesInMilestone")}</p>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between">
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
            {t("previous")}
          </Button>

          <Button
            onClick={canGoNext ? goToNextSlide : markCompleted}
            className={cn(
              "w-[156px] h-[56px]",
              "px-8 py-2 gap-2 rounded-xl transition-all duration-200",
              canGoNext
                ? "border border-slate-200 bg-white hover:bg-slate-50 text-black shadow-[0_-4px_0_0_#E2E2E280_inset]"
                : "bg-[#0027B2] hover:bg-[#001d8a] text-white font-semibold border-0"
            )}
          >
            {canGoNext ? t("skip") : t("finish")}
          </Button>
        </div>
      </div>
    )
  }

  const isGoalsMilestone = currentMilestone.milestone_type === "goals"
  const isPracticeMilestone = currentMilestone.milestone_type === "standard"
  const isPracticeTask1 = currentSlide.slide_type === "practice_task_1"
  
  // Use the actual milestone title from the API data
  const milestoneTitle = isGoalsMilestone 
    ? t("goalsMilestoneTitle") 
    : (currentMilestone.title || "")

  return (
    <div className="px-8 py-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-lg font-semibold text-black md:text-4xl">
            {milestoneTitle}
          </h1>
        </div>
      </div>

      <div>
        <SlideRenderer
          key={`${currentMilestoneIndex}-${currentSlideIndex}`}
          slide={currentSlide}
          questionProps={
            isQuestionSlide
              ? {
                  selectedChoice: questionSelectedChoice,
                  showResult: questionShowResult,
                  onSelectChoice: (idx) => updateQuestionCache({ selectedChoice: idx }),
                  onReset: () => updateQuestionCache({ selectedChoice: null, showResult: false }),
                }
              : undefined
          }
        />
        <div className="mt-5 text-lg sm:text-xl md:text-2xl leading-relaxed">
          <SafeHtml html={currentSlide.description} />
        </div>
      </div>
      
      <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between">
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

        {/* NEXT / CHECK ANSWER / COMPLETE */}
        {(() => {
          // Question slide — choice selected but not yet checked
          const needsCheck = isQuestionSlide && questionSelectedChoice !== null && !questionShowResult

          const handleClick = () => {
            if (needsCheck) {
              updateQuestionCache({ showResult: true })
              return
            }

            const proceed = () => {
              if (canGoNext) goToNextSlide()
              else markCompleted()
            }

            proceed()
          }

          const label = needsCheck
            ? t("checkAnswer")
            : canGoNext
              ? isPracticeMilestone && isPracticeTask1
                ? t("showAnswer")
                : t("next")
              : t("complete")

          const isPrimary = needsCheck || !canGoNext

          return (
            <Button
              onClick={handleClick}
              className={cn(
                "w-[156px] h-[56px]",
                "px-8 py-2 gap-2 rounded-xl transition-all duration-200",
                isPrimary
                  ? "bg-[#0027B2] hover:bg-[#001d8a] text-white font-semibold border-0"
                  : "border border-slate-200 bg-white hover:bg-slate-50 text-black shadow-[0_-4px_0_0_#E2E2E280_inset]"
              )}
            >
              {label}
            </Button>
          )
        })()}
      </div>
    </div>
  )
}
