"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  ChevronLeft,
  ChevronRight,
  Images,
  PlayCircle,
  HelpCircle
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useTaskPreview } from "./task-preview-context"
import SlideRenderer from "./slides/slide-renderer"

function getSlideTypeIcon(slideType: string) {
  if (slideType.startsWith("image")) return <Images className="h-4 w-4" />
  if (slideType.startsWith("video")) return <PlayCircle className="h-4 w-4" />
  if (slideType === "question") return <HelpCircle className="h-4 w-4" />
  return null
}

function getSlideTypeLabel(slideType: string) {
  if (slideType === "image_1") return "Image Slide"
  if (slideType === "image_2") return "2 Images"
  if (slideType === "image_3") return "3 Images"
  if (slideType.startsWith("video")) return "Video"
  if (slideType === "question") return "Question"
  return slideType
}

export default function CourseContent() {
  const {
    currentMilestone,
    currentSlide,
    currentSlideIndex,
    goToNextSlide,
    goToPrevSlide,
    canGoNext,
    canGoPrev
  } = useTaskPreview()

  if (!currentMilestone || !currentSlide) {
    return (
      <div className="flex-1 flex items-center justify-center px-8 py-8">
        <div className="text-center text-slate-500">
          <p className="text-lg font-medium">No content available</p>
          <p className="text-sm">Please load task data to view content</p>
        </div>
      </div>
    )
  }

  const totalSlidesInMilestone = currentMilestone.slides.length

  return (
    <div className="flex-1 flex flex-col px-8 py-8">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary">
              {getSlideTypeIcon(currentSlide.slide_type)}
              {getSlideTypeLabel(currentSlide.slide_type)}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 text-slate-600">
              {currentSlideIndex + 1} / {totalSlidesInMilestone}
            </span>
          </div>
          <h1 className="text-lg font-semibold text-slate-500">
            {currentMilestone.title}
          </h1>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <SlideRenderer slide={currentSlide} />
      </div>

      <div className="mt-8 flex items-center justify-between">
        <Button
          variant="outline"
          onClick={goToPrevSlide}
          disabled={!canGoPrev}
          className={cn(
            "rounded-xl px-6 h-12",
            "border-slate-200 hover:bg-slate-50",
            "transition-all duration-200",
            "disabled:opacity-50"
          )}
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>

        <div className="hidden sm:flex items-center gap-1.5">
          {currentMilestone.slides.map((_, idx) => (
            <div
              key={idx}
              className={cn(
                "h-2 rounded-full transition-all",
                idx === currentSlideIndex
                  ? "w-6 bg-primary"
                  : idx < currentSlideIndex
                    ? "w-2 bg-green-400"
                    : "w-2 bg-slate-200"
              )}
            />
          ))}
        </div>

        <Button
          onClick={goToNextSlide}
          disabled={!canGoNext}
          className={cn(
            "rounded-xl px-6 h-12",
            "bg-gradient-to-r from-primary to-primary/90",
            "shadow-[0_4px_14px_-4px_rgba(var(--primary),0.4)]",
            "hover:shadow-[0_6px_20px_-4px_rgba(var(--primary),0.5)]",
            "transition-all duration-200",
            "disabled:opacity-50"
          )}
        >
          {canGoNext ? "Next" : "Complete"}
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
