"use client"

import * as React from "react"
import { useLocale, useTranslations } from "next-intl"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card, CardContent } from "@/components/ui/Card"
import { useSidebar } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"
import {
  Images,
  PlayCircle,
  HelpCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Flag,
  Target
} from "lucide-react"
import { useTaskPreview, Milestone, Slide } from "./task-preview-context"

type SlideStatus = "active" | "available" | "locked" | "done"

function getSlideIcon(slideType: string) {
  if (slideType === "goals") return Target
  if (slideType.startsWith("video")) return PlayCircle
  if (slideType === "question") return HelpCircle
  return Images
}

function getSlideStatus(
  milestoneIndex: number,
  slideIndex: number,
  currentMilestoneIndex: number,
  currentSlideIndex: number
): SlideStatus {
  if (milestoneIndex < currentMilestoneIndex) return "done"
  if (milestoneIndex > currentMilestoneIndex) return "locked"
  if (slideIndex < currentSlideIndex) return "done"
  if (slideIndex === currentSlideIndex) return "active"
  return "available"
}

function MilestoneCard({
  milestone,
  milestoneIndex,
  isActive,
  isCompleted,
  isLocked,
  collapsed
}: {
  milestone: Milestone
  milestoneIndex: number
  isActive: boolean
  isCompleted: boolean
  isLocked: boolean
  collapsed: boolean
}) {
  const t = useTranslations("taskPreview")
  const isGoalsMilestone = milestone.milestone_type === "goals"

  const milestoneTitle = isGoalsMilestone
    ? t("goalsMilestoneTitle")
    : milestone.title

  if (collapsed) {
    return (
      <div
        className={cn(
          "mx-auto grid h-12 w-12 place-items-center rounded-xl transition-all",
          isGoalsMilestone
            ? "bg-gradient-to-br from-secondary to-secondary-alt text-white shadow-lg shadow-secondary/25"
            : isActive
              ? "bg-gradient-to-br from-primary to-primary/80 text-white shadow-lg shadow-primary/25"
              : isCompleted
                ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-md"
                : "bg-slate-100 text-slate-400 border-2 border-dashed border-slate-200"
        )}
      >
        {isGoalsMilestone ? (
          <Target className="h-5 w-5" />
        ) : isCompleted ? (
          <CheckCircle2 className="h-5 w-5" />
        ) : (
          <span className="text-sm font-bold">{milestoneIndex + 1}</span>
        )}
      </div>
    )
  }

  return (
    <Card
      className={cn(
        "mx-auto w-full max-w-[280px] rounded-2xl border-2 bg-white transition-all duration-300",
        isGoalsMilestone
          ? "border-secondary shadow-[0_6px_0_0_rgba(255,175,36,0.4)]"
          : isActive
            ? "border-primary shadow-[0_6px_0_0_rgba(var(--primary-rgb),0.4)]"
            : isCompleted
              ? "border-emerald-400 shadow-[0_6px_0_0_rgba(16,185,129,0.4)]"
              : "border-slate-200 shadow-[0_6px_0_0_rgba(148,163,184,0.3)]",
        isLocked && "opacity-60"
      )}
    >
      <CardContent className="px-5 py-4 text-center">
        <div
          className={cn(
            "text-[10px] font-bold uppercase tracking-widest",
            isGoalsMilestone
              ? "text-secondary-alt"
              : isActive
                ? "text-primary"
                : isCompleted
                  ? "text-emerald-600"
                  : "text-slate-400"
          )}
        >
          {isGoalsMilestone
            ? t("goals")
            : `${t("level")} ${milestoneIndex + 1}`}
        </div>
        <div
          className={cn(
            "mt-1.5 text-lg font-bold capitalize",
            isGoalsMilestone
              ? "text-secondary-foreground"
              : isActive
                ? "text-slate-900"
                : isCompleted
                  ? "text-emerald-700"
                  : "text-slate-500"
          )}
        >
          {milestoneTitle}
        </div>
        {isActive && !isGoalsMilestone && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <span className="text-xs font-semibold text-primary">
              {t("inProgress")}
            </span>
          </div>
        )}
        {isGoalsMilestone && isActive && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1">
            <Target className="h-3.5 w-3.5 text-secondary" />
            <span className="text-xs font-semibold text-secondary-alt">
              {t("inProgress")}
            </span>
          </div>
        )}
        {isCompleted && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span className="text-xs font-semibold text-emerald-600">
              {t("completed")}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function SlideNode({
  slide,
  slideIndex,
  milestoneIndex,
  side,
  status,
  collapsed,
  onClick
}: {
  slide: Slide
  slideIndex: number
  milestoneIndex: number
  side: "left" | "middle" | "right"
  status: SlideStatus
  collapsed: boolean
  onClick: () => void
}) {
  const t = useTranslations("taskPreview")
  const Icon = getSlideIcon(slide.slide_type)
  console.log({ slide })

  const isLocked = status === "locked"
  const isActive = status === "active"
  const isDone = status === "done"

  if (collapsed) {
    return (
      <div className="flex justify-center">
        <button
          type="button"
          disabled={isLocked}
          onClick={onClick}
          className={cn(
            "relative grid h-10 w-10 place-items-center rounded-full transition-all duration-200",
            isActive
              ? "bg-primary text-white shadow-lg shadow-primary/30 ring-4 ring-primary/20"
              : isDone
                ? "bg-emerald-500 text-white"
                : "bg-slate-200 text-slate-400",
            isLocked && "cursor-not-allowed opacity-50"
          )}
        >
          {isLocked ? (
            <Lock className="h-4 w-4" />
          ) : isDone && !isActive ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Icon className="h-4 w-4" />
          )}
        </button>
      </div>
    )
  }

  const wrapperClass =
    side === "left"
      ? "justify-start ps-6"
      : side === "right"
        ? "justify-end pe-6"
        : "justify-center"

  const flexDirection = side === "right" ? "flex-row-reverse" : "flex-row"

  return (
    <div className={cn("flex w-full items-center", wrapperClass)}>
      <button
        type="button"
        disabled={isLocked}
        onClick={onClick}
        className={cn(
          "group flex items-center gap-3 transition-all duration-200",
          flexDirection,
          isLocked && "cursor-not-allowed"
        )}
      >
        <span
          className={cn(
            "relative grid h-14 w-14 place-items-center rounded-full border-2 transition-all duration-300",
            isActive
              ? "border-primary/30 bg-gradient-to-br from-primary to-primary/80 text-white shadow-[0_6px_0_0_rgba(var(--primary-rgb),0.3)]"
              : isDone
                ? "border-emerald-300 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-[0_6px_0_0_rgba(16,185,129,0.3)]"
                : "border-slate-200 bg-slate-100 text-slate-400 shadow-[0_6px_0_0_rgba(148,163,184,0.3)]",
            isLocked && "opacity-50",
            !isLocked &&
              !isActive &&
              "group-hover:scale-105 group-hover:shadow-lg"
          )}
        >
          {isLocked ? (
            <Lock className="h-5 w-5" />
          ) : isDone && !isActive ? (
            <CheckCircle2 className="h-5 w-5" />
          ) : (
            <Icon className="h-5 w-5" />
          )}
          {isActive && (
            <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-20" />
          )}
        </span>

        <span
          className={cn(
            "text-sm font-semibold transition-colors",
            isActive
              ? "text-slate-900"
              : isDone
                ? "text-emerald-700"
                : "text-slate-400",
            isLocked && "text-slate-300"
          )}
        >
          {slide.slide_type == "goals"
            ? t("goals")
            : slide.title ||
              slide.question_title ||
              `${t("slide")} ${slideIndex + 1}`}
        </span>
      </button>
    </div>
  )
}

function ConnectorLine({
  fromStatus,
  collapsed
}: {
  fromStatus: SlideStatus
  collapsed: boolean
}) {
  const isDone = fromStatus === "done"

  return (
    <div className={cn("flex justify-center", collapsed ? "my-1" : "my-3")}>
      <div
        className={cn(
          "w-0.5 transition-colors duration-300",
          collapsed ? "h-0" : "h-6",
          isDone ? "bg-emerald-300" : "bg-slate-200"
        )}
      />
    </div>
  )
}

export default function CourseSidebar() {
  const t = useTranslations("taskPreview")
  const {
    milestones,
    totalProgress,
    currentMilestoneIndex,
    currentSlideIndex,
    setCurrentMilestone,
    setCurrentSlide,
    sidebarCollapsed: collapsed,
    setSidebarCollapsed
  } = useTaskPreview()

  const {
    open: adminSidebarOpen,
    openMobile: adminSidebarOpenMobile,
    setOpen: setAdminSidebarOpen,
    setOpenMobile: setAdminSidebarOpenMobile,
    isMobile
  } = useSidebar()

  const activeSlideRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (activeSlideRef.current) {
      activeSlideRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center"
      })
    }
  }, [currentMilestoneIndex, currentSlideIndex])

  React.useEffect(() => {
    const adminIsOpen = isMobile ? adminSidebarOpenMobile : adminSidebarOpen
    if (adminIsOpen && !collapsed) {
      setSidebarCollapsed(true)
    }
  }, [
    adminSidebarOpen,
    adminSidebarOpenMobile,
    isMobile,
    collapsed,
    setSidebarCollapsed
  ])
  const locale = useLocale()
  const isAr = locale === "ar" ? true : false
  const totalSlides = milestones.reduce((acc, m) => acc + m.slides.length, 0)

  let completedSlides = 0
  for (let i = 0; i < currentMilestoneIndex; i++) {
    completedSlides += milestones[i]?.slides.length ?? 0
  }
  completedSlides += currentSlideIndex

  const handleToggleSidebar = React.useCallback(() => {
    const newCollapsed = !collapsed
    setSidebarCollapsed(newCollapsed)

    if (!newCollapsed) {
      if (isMobile) {
        setAdminSidebarOpenMobile(false)
      } else {
        setAdminSidebarOpen(false)
      }
    }
  }, [
    collapsed,
    setSidebarCollapsed,
    isMobile,
    setAdminSidebarOpen,
    setAdminSidebarOpenMobile
  ])

  const handleSlideClick = (milestoneIndex: number, slideIndex: number) => {
    if (milestoneIndex !== currentMilestoneIndex) {
      setCurrentMilestone(milestoneIndex)
    }
    setCurrentSlide(slideIndex)
  }

  return (
    <>
      {!collapsed && (
        <div
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={() => setSidebarCollapsed(true)}
        />
      )}

      <aside
        className={cn(
          "flex flex-col transition-all duration-300 ease-in-out z-50",
          "fixed end-0 top-[70px] lg:top-[52px] h-[calc(100dvh-120px)] lg:h-[calc(100dvh-52px)]",
          "bg-gradient-to-b from-slate-50/80 to-white",
          "border-s border-slate-100 shadow-lg lg:shadow-none",
          "max-lg:w-[min(280px,85vw)]",
          collapsed
            ? "max-lg:translate-x-full rtl:max-lg:-translate-x-full lg:w-[80px]"
            : "max-lg:translate-x-0 lg:w-[380px]",
          "lg:my-4 lg:rounded-lg lg:h-[calc(100dvh-120px)]"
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
          <button
            type="button"
            onClick={handleToggleSidebar}
            className={cn(
              "grid h-10 w-10 place-items-center rounded-xl",
              "bg-white border border-slate-200",
              "transition-all hover:bg-slate-50 hover:shadow-sm"
            )}
            aria-label={collapsed ? t("expandSidebar") : t("collapseSidebar")}
          >
            {collapsed ? (
              isAr ? (
                <ChevronRight className="h-5 w-5 text-slate-600" />
              ) : (
                <ChevronLeft className="h-5 w-5 text-slate-600" />
              )
            ) : isAr ? (
              <ChevronLeft className="h-5 w-5 text-slate-600" />
            ) : (
              <ChevronRight className="h-5 w-5 text-slate-600" />
            )}
          </button>

          {!collapsed && (
            <div className="text-end">
              <div className="text-sm font-bold text-slate-800">
                {t("taskPreview")}
              </div>
              <div className="text-xs text-muted-foreground">
                {milestones.length} {t("milestones")}
              </div>
            </div>
          )}
        </div>

        <ScrollArea className="flex-1 min-h-0">
          <div className={cn("py-6", collapsed ? "px-2" : "px-5")}>
            {milestones.length > 0 ? (
              <div className="space-y-6">
                {milestones.map((milestone, mIdx) => {
                  const isMilestoneActive = currentMilestoneIndex === mIdx
                  const isMilestoneCompleted = mIdx < currentMilestoneIndex
                  const isMilestoneLocked = mIdx > currentMilestoneIndex

                  let milestoneZigzag = 0

                  return (
                    <div key={mIdx} className="space-y-4">
                      <MilestoneCard
                        milestone={milestone}
                        milestoneIndex={mIdx}
                        isActive={isMilestoneActive}
                        isCompleted={isMilestoneCompleted}
                        isLocked={isMilestoneLocked}
                        collapsed={collapsed}
                      />

                      {milestone.slides.length > 0 && (
                        <ConnectorLine
                          fromStatus={isMilestoneCompleted ? "done" : "locked"}
                          collapsed={!collapsed}
                        />
                      )}

                      <div className="space-y-1">
                        {milestone.slides.map((slide, sIdx) => {
                          const status = getSlideStatus(
                            mIdx,
                            sIdx,
                            currentMilestoneIndex,
                            currentSlideIndex
                          )

                          const position = milestoneZigzag % 4
                          const side: "left" | "middle" | "right" =
                            position === 0
                              ? "left"
                              : position === 1
                                ? "middle"
                                : position === 2
                                  ? "right"
                                  : "middle"

                          milestoneZigzag += 1
                          const isLastSlide =
                            sIdx === milestone.slides.length - 1
                          const isActiveSlide = status === "active"

                          return (
                            <React.Fragment key={sIdx}>
                              <div ref={isActiveSlide ? activeSlideRef : null}>
                                <SlideNode
                                  slide={slide}
                                  slideIndex={sIdx}
                                  milestoneIndex={mIdx}
                                  side={side}
                                  status={status}
                                  collapsed={collapsed}
                                  onClick={() => handleSlideClick(mIdx, sIdx)}
                                />
                              </div>
                              {!isLastSlide && (
                                <ConnectorLine
                                  fromStatus={status}
                                  collapsed={!collapsed}
                                />
                              )}
                            </React.Fragment>
                          )
                        })}
                      </div>

                      {mIdx < milestones.length - 1 && (
                        <ConnectorLine
                          fromStatus={isMilestoneCompleted ? "done" : "locked"}
                          collapsed={!collapsed}
                        />
                      )}

                      {mIdx === milestones.length - 1 && (
                        <>
                          <ConnectorLine
                            fromStatus={
                              currentMilestoneIndex > mIdx ||
                              (currentMilestoneIndex === mIdx &&
                                currentSlideIndex ===
                                  milestone.slides.length - 1)
                                ? "done"
                                : "locked"
                            }
                            collapsed={!collapsed}
                          />
                          <div
                            className={cn(
                              "flex items-center gap-3",
                              collapsed ? "justify-center" : "justify-center"
                            )}
                          >
                            <div
                              className={cn(
                                "grid shrink-0 place-items-center rounded-2xl transition-all",
                                collapsed ? "h-12 w-12" : "h-14 w-14",
                                "bg-gradient-to-br from-amber-100 to-amber-200",
                                "border-2 border-amber-300 border-dashed",
                                "text-amber-600 shadow-[0_6px_0_0_rgba(217,119,6,0.2)]"
                              )}
                            >
                              <Flag className="h-5 w-5" />
                            </div>
                            {!collapsed && (
                              <div>
                                <div className="text-sm font-bold text-amber-700">
                                  {t("finishLine")}
                                </div>
                                <div className="text-xs text-amber-600/70">
                                  {t("completeAllMilestones")}
                                </div>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center text-slate-400 py-8">
                <p className="text-sm">{t("noMilestonesAvailable")}</p>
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
                <span className="text-slate-500">{t("journeyProgress")}</span>
                <span className="font-semibold text-primary">
                  {completedSlides}/{totalSlides} {t("slides")}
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
    </>
  )
}
