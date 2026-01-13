"use client"

import * as React from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import {
  Star,
  Images,
  PlayCircle,
  HelpCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag
} from "lucide-react"
import { useTaskPreview, Milestone, Slide } from "./task-preview-context"

function getSlideIcon(slideType: string) {
  if (slideType.startsWith("image")) return Images
  if (slideType.startsWith("video")) return PlayCircle
  if (slideType === "question") return HelpCircle
  return Images
}

function SlideNode({
  slide,
  slideIndex,
  milestoneIndex,
  isLast,
  collapsed
}: {
  slide: Slide
  slideIndex: number
  milestoneIndex: number
  isLast: boolean
  collapsed: boolean
}) {
  const {
    currentMilestoneIndex,
    currentSlideIndex,
    setCurrentMilestone,
    setCurrentSlide
  } = useTaskPreview()

  const isActive =
    currentMilestoneIndex === milestoneIndex && currentSlideIndex === slideIndex
  const isCompleted =
    milestoneIndex < currentMilestoneIndex ||
    (milestoneIndex === currentMilestoneIndex && slideIndex < currentSlideIndex)

  const Icon = getSlideIcon(slide.slide_type)

  const handleClick = () => {
    if (milestoneIndex !== currentMilestoneIndex) {
      setCurrentMilestone(milestoneIndex)
    }
    setCurrentSlide(slideIndex)
  }

  return (
    <div className="relative flex items-start gap-3">
      {/* Connector line */}
      {!isLast && (
        <div
          className={cn(
            "absolute top-10 left-[18px] w-0.5 h-[calc(100%+8px)]",
            isCompleted ? "bg-green-300" : "bg-slate-200"
          )}
        />
      )}

      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "relative z-10 grid shrink-0 place-items-center rounded-full transition-all duration-200",
          "h-9 w-9",
          isActive
            ? "bg-primary text-white shadow-lg shadow-primary/30 ring-4 ring-primary/20"
            : isCompleted
              ? "bg-green-500 text-white"
              : "bg-slate-200 text-slate-500 hover:bg-slate-300"
        )}
      >
        {isCompleted && !isActive ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <Icon className="h-4 w-4" />
        )}
        {isActive && (
          <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-20" />
        )}
      </button>

      {!collapsed && (
        <div className="flex-1 min-w-0 pt-1.5 pb-4">
          <span
            className={cn(
              "block text-sm font-medium truncate",
              isActive
                ? "text-primary"
                : isCompleted
                  ? "text-green-700"
                  : "text-slate-600"
            )}
          >
            {slide.title || slide.question_title || `Slide ${slideIndex + 1}`}
          </span>
          {isActive && <span className="text-xs text-primary/70">Current</span>}
        </div>
      )}
    </div>
  )
}

function MilestoneSection({
  milestone,
  milestoneIndex,
  collapsed
}: {
  milestone: Milestone
  milestoneIndex: number
  collapsed: boolean
}) {
  const { currentMilestoneIndex } = useTaskPreview()

  const isActive = currentMilestoneIndex === milestoneIndex
  const isCompleted = milestoneIndex < currentMilestoneIndex

  const [expanded, setExpanded] = React.useState(isActive)

  React.useEffect(() => {
    if (isActive) setExpanded(true)
  }, [isActive])

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          if (!isActive && !isCompleted) return
          setExpanded(!expanded)
        }}
        className={cn(
          "relative z-10 flex items-center gap-3 w-full text-left",
          "transition-all duration-200",
          collapsed ? "justify-center" : ""
        )}
      >
        <div
          className={cn(
            "grid shrink-0 place-items-center rounded-xl transition-all",
            collapsed ? "h-10 w-10" : "h-11 w-11",
            isActive
              ? "bg-gradient-to-br from-primary to-primary/80 text-white shadow-lg shadow-primary/25"
              : isCompleted
                ? "bg-gradient-to-br from-green-500 to-green-600 text-white shadow-md"
                : "bg-slate-100 text-slate-400 border-2 border-dashed border-slate-200"
          )}
        >
          {isCompleted ? (
            <CheckCircle2 className="h-5 w-5" />
          ) : (
            <span className="text-sm font-bold">{milestoneIndex + 1}</span>
          )}
        </div>

        {!collapsed && (
          <div className="flex-1 min-w-0">
            <div
              className={cn(
                "text-xs font-medium uppercase tracking-wider",
                isActive
                  ? "text-primary"
                  : isCompleted
                    ? "text-green-600"
                    : "text-slate-400"
              )}
            >
              Milestone {milestoneIndex + 1}
            </div>
            <div
              className={cn(
                "text-base font-semibold truncate capitalize",
                isActive
                  ? "text-slate-900"
                  : isCompleted
                    ? "text-green-700"
                    : "text-slate-500"
              )}
            >
              {milestone.title}
            </div>
          </div>
        )}

        {!collapsed && (isActive || isCompleted) && (
          <ChevronRight
            className={cn(
              "h-4 w-4 text-slate-400 transition-transform duration-200",
              expanded && "rotate-90"
            )}
          />
        )}
      </button>

      {expanded && !collapsed && (
        <div className="mt-4 ml-5 pl-5 border-l-2 border-slate-100">
          {milestone.slides.map((slide, idx) => (
            <SlideNode
              key={idx}
              slide={slide}
              slideIndex={idx}
              milestoneIndex={milestoneIndex}
              isLast={idx === milestone.slides.length - 1}
              collapsed={collapsed}
            />
          ))}
        </div>
      )}

      <div
        className={cn("my-4", collapsed ? "flex justify-center" : "ml-[21px]")}
      >
        <div
          className={cn(
            "w-0.5 h-6",
            isCompleted ? "bg-green-300" : "bg-slate-200"
          )}
        />
      </div>
    </div>
  )
}

export default function CourseSidebar() {
  const {
    data,
    totalProgress,
    currentMilestoneIndex,
    currentSlideIndex,
    sidebarCollapsed: collapsed,
    setSidebarCollapsed
  } = useTaskPreview()

  const milestones = data?.milestones ?? []
  const totalSlides = milestones.reduce((acc, m) => acc + m.slides.length, 0)

  let completedSlides = 0
  for (let i = 0; i < currentMilestoneIndex; i++) {
    completedSlides += milestones[i]?.slides.length ?? 0
  }
  completedSlides += currentSlideIndex

  return (
    <aside
      className={cn(
        "flex flex-col transition-all duration-300 ease-in-out",
        "bg-gradient-to-b from-slate-50 to-white",
        "border-l border-slate-100",
        collapsed ? "w-[80px]" : "w-[380px]"
      )}
    >
      <div
        className={cn(
          "flex items-center px-4 py-4",
          "border-b border-slate-100",
          "bg-white/80 backdrop-blur-sm",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        {!collapsed && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={cn(
                "grid h-10 w-10 place-items-center rounded-xl",
                "bg-gradient-to-br from-amber-50 to-amber-100",
                "border border-amber-200",
                "transition-all hover:scale-105 hover:shadow-sm"
              )}
              aria-label="Favorite"
            >
              <Star className="h-5 w-5 text-amber-500 fill-amber-400" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setSidebarCollapsed(!collapsed)}
          className={cn(
            "grid h-10 w-10 place-items-center rounded-xl",
            "bg-white border border-slate-200",
            "transition-all hover:bg-slate-50 hover:shadow-sm"
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronLeft className="h-5 w-5 text-slate-600" />
          ) : (
            <ChevronRight className="h-5 w-5 text-slate-600" />
          )}
        </button>

        {!collapsed && (
          <div className="text-right">
            <div className="text-sm font-bold text-slate-800">Task Preview</div>
            <div className="text-xs text-muted-foreground">
              {milestones.length} Milestones
            </div>
          </div>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className={cn("py-6", collapsed ? "px-2" : "px-5")}>
          {!collapsed && (
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Your Journey
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Complete each milestone to progress
              </p>
            </div>
          )}

          {milestones.length > 0 ? (
            <div className="space-y-0">
              {milestones.map((milestone, idx) => (
                <React.Fragment key={idx}>
                  <MilestoneSection
                    milestone={milestone}
                    milestoneIndex={idx}
                    collapsed={collapsed}
                  />
                  {idx === milestones.length - 1 && (
                    <div
                      className={cn(
                        "flex items-center gap-3",
                        collapsed ? "justify-center" : ""
                      )}
                    >
                      <div
                        className={cn(
                          "grid shrink-0 place-items-center rounded-xl",
                          collapsed ? "h-10 w-10" : "h-11 w-11",
                          "bg-gradient-to-br from-amber-100 to-amber-200",
                          "border-2 border-amber-300 border-dashed",
                          "text-amber-600"
                        )}
                      >
                        <Flag className="h-5 w-5" />
                      </div>
                      {!collapsed && (
                        <div>
                          <div className="text-sm font-semibold text-amber-700">
                            Finish Line
                          </div>
                          <div className="text-xs text-amber-600/70">
                            Complete all milestones
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          ) : (
            <div className="text-center text-slate-400 py-8">
              <p className="text-sm">No milestones available</p>
            </div>
          )}
        </div>
      </ScrollArea>

      <div
        className={cn(
          "py-4 border-t border-slate-100",
          "bg-white/80 backdrop-blur-sm",
          collapsed ? "px-2" : "px-4"
        )}
      >
        {collapsed ? (
          <div className="flex flex-col items-center gap-1">
            <div className="text-lg font-bold text-primary">
              {totalProgress}%
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-primary/80 transition-all duration-300"
                style={{ width: `${totalProgress}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Journey Progress</span>
              <span className="font-semibold text-primary">
                {completedSlides}/{totalSlides} slides
              </span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-primary/80 transition-all duration-500"
                style={{ width: `${totalProgress}%` }}
              />
            </div>
          </>
        )}
      </div>
    </aside>
  )
}
