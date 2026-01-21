"use client"

import * as React from "react"
import { useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  ChevronLeft,
  ChevronRight,
  Images,
  PlayCircle,
  HelpCircle,
  Target
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useTaskPreview } from "./task-preview-context"
import SlideRenderer from "./slides/slide-renderer"
import { SafeHtml } from "@/lib/safeHtml"

function getSlideTypeIcon(slideType: string) {
  if (slideType === "goals") return <Target className="h-4 w-4" />
  if (slideType.startsWith("image")) return <Images className="h-4 w-4" />
  if (slideType.startsWith("video")) return <PlayCircle className="h-4 w-4" />
  if (slideType === "question") return <HelpCircle className="h-4 w-4" />
  return null
}

export default function CourseContent() {
  const t = useTranslations("taskPreview")
  const {
    currentMilestone,
    currentSlide,
    currentSlideIndex,
    goToNextSlide,
    goToPrevSlide,
    canGoNext,
    canGoPrev
  } = useTaskPreview()

  const getSlideTypeLabel = React.useCallback(
    (slideType: string) => {
      if (slideType === "goals") return t("goals")
      if (slideType === "image_1") return t("imageSlide")
      if (slideType === "image_2") return t("twoImages")
      if (slideType === "image_3") return t("threeImages")
      if (slideType.startsWith("video")) return t("video")
      if (slideType === "question") return t("question")
      return slideType
    },
    [t]
  )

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
  const milestoneTitle = isGoalsMilestone
    ? t("goalsMilestoneTitle")
    : currentMilestone.title
  // const totalSlidesInMilestone = currentMilestone.slides.length

  return (
    <div className="flex-1 flex flex-col px-8 py-8">
      <div className="flex items-start justify-between gap-4 mb-2">
        <div>
          {/* <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary">
              {getSlideTypeIcon(currentSlide.slide_type)}
              {getSlideTypeLabel(currentSlide.slide_type)}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 text-slate-600">
              {currentSlideIndex + 1} / {totalSlidesInMilestone}
            </span>
          </div> */}
          <h1 className="text-lg font-semibold text-black md:text-4xl">
            {milestoneTitle}
          </h1>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <SlideRenderer slide={currentSlide} />
      </div>

      <div className="mt-5">
        <SafeHtml html={currentSlide.description} />
      </div>
      <div className="mt-8 flex items-center justify-between">
        {/* PREVIOUS */}
        <Button
          variant="outline"
          onClick={goToPrevSlide}
          disabled={!canGoPrev}
          className={cn(
            // size
            "w-[156px] h-[56px]",
            // spacing
            "px-8 py-2 gap-2",
            // shape + border + bg
            "rounded-xl border border-slate-200 bg-white",
            // hover/disabled
            "hover:bg-slate-50 transition-all duration-200",
            "disabled:opacity-50"
          )}
        >
          {isRTL ? (
            <>
              <ChevronRight className="h-4 w-4" />
              {t("previous")}
            </>
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              {t("previous")}
            </>
          )}
        </Button>

        {/* NEXT */}
        <Button
          onClick={goToNextSlide}
          disabled={!canGoNext}
          className={cn(
            // size
            "w-[156px] h-[56px]",
            // spacing
            "px-8 py-2 gap-2",
            // shape + border + bg
            "rounded-xl border border-slate-200 bg-white",
            // hover/disabled
            "hover:bg-slate-50 transition-all duration-200",
            "disabled:opacity-50 text-black"
          )}
        >
          {isRTL ? (
            <>
              {canGoNext ? t("next") : t("complete")}
              <ChevronLeft className="h-4 w-4" />
            </>
          ) : (
            <>
              {canGoNext ? t("next") : t("complete")}
              <ChevronRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
