"use client"

import * as React from "react"
import { useLocale, useTranslations } from "next-intl"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card, CardContent } from "@/components/ui/Card"
import { useSidebar } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"
import {
  Play,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  Target,
  HelpCircle
} from "lucide-react"
import { useTaskPreview, Milestone, Slide, SlideCategory } from "./task-preview-context"

type SlideStatus = "active" | "available" | "locked" | "done"

function getSlideIcon(slideType: string) {
  if (slideType === "goals") return Target
  if (slideType.startsWith("video")) return Play
  if (slideType === "question") return null
  return BookOpen
}

function getCategoryIcon(category: SlideCategory) {
  if (category === "video") return Play
  if (category === "reading") return BookOpen
  if (category === "quiz") return HelpCircle
  return BookOpen
}

function getCategoryLabel(category: SlideCategory) {
  if (category === "video") return "Video"
  if (category === "reading") return "Reading"
  if (category === "quiz") return "Quiz"
  return category
}

type CategoryGroup = {
  category: SlideCategory
  startIndex: number
  count: number
}

function getCategoryGroups(slides: Slide[]): CategoryGroup[] {
  const groups: CategoryGroup[] = []
  const seen = new Set<SlideCategory>()
  for (let i = 0; i < slides.length; i++) {
    const cat = slides[i].category
    if (cat && !seen.has(cat)) {
      seen.add(cat)
      groups.push({
        category: cat,
        startIndex: i,
        count: slides.filter((s) => s.category === cat).length
      })
    }
  }
  return groups
}

function getCategoryGroupStatus(
  group: CategoryGroup,
  milestoneIndex: number,
  currentMilestoneIndex: number,
  currentSlideIndex: number
): SlideStatus {
  if (milestoneIndex < currentMilestoneIndex) return "done"
  if (milestoneIndex > currentMilestoneIndex) return "locked"
  const endIndex = group.startIndex + group.count - 1
  if (currentSlideIndex > endIndex) return "done"
  if (currentSlideIndex >= group.startIndex && currentSlideIndex <= endIndex)
    return "active"
  return "available"
}
export const truncate = (s?: string, max = 10) =>
  s && s.length > max ? s.slice(0, max) + "..." : s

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
  const { milestones } = useTaskPreview()
  const isGoalsMilestone = milestone.milestone_type === "goals"

  // Hardcoded milestone names based on order
  const getMilestoneTitle = () => {
    if (isGoalsMilestone) return t("goalsMilestoneTitle")
    
    const milestoneNames = [
      "Foundation",
      "The Task", 
      "Input Collection",
      "Task Processing",
      "Practice"
    ]
    
    // Adjust index if Goals milestone is present at index 0
    const hasGoals = milestones[0]?.milestone_type === "goals"
    const actualIndex = hasGoals ? milestoneIndex - 1 : milestoneIndex
    
    return milestoneNames[actualIndex] || milestone.title
  }

  const milestoneTitle = getMilestoneTitle()

  if (collapsed) {
    return (
      <div
        className={cn(
          "mx-auto grid h-12 w-12 place-items-center rounded-xl transition-all",
          isCompleted
            ? "bg-gradient-to-b from-[#22C55E] to-[#16A34A] text-white shadow-[0_4px_0_0_#15803D]"
            : isGoalsMilestone || isActive
              ? "bg-gradient-to-b from-[#007BFF] to-[#0072EB] text-white shadow-[0_4px_0_0_#064C98]"
              : "bg-slate-100 text-slate-400 border-2 border-dashed border-slate-200"
        )}
      >
        {isCompleted ? (
          <CheckCircle2 className="h-5 w-5" />
        ) : isGoalsMilestone ? (
          <Target className="h-5 w-5" />
        ) : (
          <span className="text-sm font-bold">{milestoneIndex + 1}</span>
        )}
      </div>
    )
  }

  return (
    <Card
      className={cn(
        "mx-auto w-[296px] h-[72px] rounded-[16px] border border-b-4 bg-white opacity-80 transition-all duration-300",
        isCompleted
          ? "border-[#22C55E] border-b-[#16A34A]"
          : isGoalsMilestone || isActive
            ? "border-primary border-b-primary"
            : "border-slate-200 border-b-slate-300",
        isLocked && "opacity-60"
      )}
    >
      <CardContent className="flex flex-col items-center justify-center gap-2 h-full p-0">
        <div
          className={cn(
            "text-[10px] font-bold uppercase tracking-widest",
            isCompleted
              ? "text-[#16A34A]"
              : isGoalsMilestone || isActive
                ? "text-primary"
                : "text-slate-400"
          )}
        >
          {isGoalsMilestone ? t("goals") : `${t("level")} ${milestoneIndex}`}
        </div>
        <div
          className={cn(
            "text-lg font-bold capitalize",
            isCompleted
              ? "text-[#15803D]"
              : isGoalsMilestone || isActive
                ? "text-slate-900"
                : "text-slate-500"
          )}
        >
          {milestoneTitle}
        </div>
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
  const isQuestion = slide.slide_type === "question"

  const isLocked = status === "locked"
  const isActive = status === "active"
  const isDone = status === "done"

  const iconColor = isActive || isDone ? "#FFFFFF" : "#6C757D"
  const isGoals = slide.slide_type === "goals"
  console.log(slide)

  if (collapsed) {
    return (
      <div className="flex justify-center">
        <button
          type="button"
          disabled={isLocked}
          onClick={onClick}
          className={cn(
            "relative grid w-[68px] h-[57px] place-items-center rounded-[45px] transition-all duration-200",
            isActive
              ? "bg-gradient-to-b from-[#007BFF] to-[#0072EB] shadow-[0_7px_0_0_#064C98]"
              : isDone
                ? "bg-gradient-to-b from-[#22C55E] to-[#16A34A] shadow-[0_7px_0_0_#15803D]"
                : "bg-[#D3D6D8] shadow-[0_7px_0_0_#6C757D]",
            isLocked && "cursor-not-allowed opacity-50"
          )}
        >
          {isQuestion ? (
            <span className="text-xl font-bold" style={{ color: iconColor }}>
              ?
            </span>
          ) : Icon ? (
            <Icon
              className="h-5 w-5"
              fill={isGoals ? "none" : iconColor}
              stroke={iconColor}
            />
          ) : null}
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

  return (
    <div className={cn("flex w-full items-center", wrapperClass)}>
      <button
        type="button"
        disabled={isLocked}
        onClick={onClick}
        className={cn(
          "group flex items-center gap-3 transition-all duration-200",
          isLocked && "cursor-not-allowed"
        )}
      >
        <span
          className={cn(
            "relative grid w-[68px] h-[57px] place-items-center rounded-[45px] transition-all duration-300",
            isActive
              ? "bg-gradient-to-b from-[#007BFF] to-[#0072EB] shadow-[0_7px_0_0_#064C98]"
              : isDone
                ? "bg-gradient-to-b from-[#22C55E] to-[#16A34A] shadow-[0_7px_0_0_#15803D]"
                : "bg-[#D3D6D8] shadow-[0_7px_0_0_#6C757D]",
            isLocked && "opacity-50",
            !isLocked && !isActive && "group-hover:scale-105"
          )}
        >
          {isQuestion ? (
            <span className="text-xl font-bold" style={{ color: iconColor }}>
              ?
            </span>
          ) : Icon ? (
            <Icon
              className="h-5 w-5"
              fill={isGoals ? "none" : iconColor}
              stroke={iconColor}
            />
          ) : null}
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
            : slide.type || `${t("slide")} ${slideIndex + 1}`}
        </span>
      </button>
    </div>
  )
}

function CategoryNode({
  category,
  count,
  status,
  collapsed,
  side,
  onClick
}: {
  category: SlideCategory
  count: number
  status: SlideStatus
  collapsed: boolean
  side: "left" | "middle" | "right"
  onClick: () => void
}) {
  const Icon = getCategoryIcon(category)
  const label = getCategoryLabel(category)
  const isQuiz = category === "quiz"

  const isLocked = status === "locked"
  const isActive = status === "active"
  const isDone = status === "done"

  const iconColor = isActive || isDone ? "#FFFFFF" : "#6C757D"

  if (collapsed) {
    return (
      <div className="flex justify-center">
        <button
          type="button"
          disabled={isLocked}
          onClick={onClick}
          className={cn(
            "relative grid w-[68px] h-[57px] place-items-center rounded-[45px] transition-all duration-200",
            isActive
              ? "bg-gradient-to-b from-[#007BFF] to-[#0072EB] shadow-[0_7px_0_0_#064C98]"
              : isDone
                ? "bg-gradient-to-b from-[#22C55E] to-[#16A34A] shadow-[0_7px_0_0_#15803D]"
                : "bg-[#D3D6D8] shadow-[0_7px_0_0_#6C757D]",
            isLocked && "cursor-not-allowed opacity-50"
          )}
        >
          {isQuiz ? (
            <span className="text-xl font-bold" style={{ color: iconColor }}>
              ?
            </span>
          ) : (
            <Icon
              className="h-5 w-5"
              fill={iconColor}
              stroke={iconColor}
            />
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
        : "justify-center ps-[9px] mt-[5px]"

  return (
    <div className={cn("flex w-full items-center", wrapperClass)}>
      <button
        type="button"
        disabled={isLocked}
        onClick={onClick}
        className={cn(
          "group flex items-center gap-3 transition-all duration-200",
          isLocked && "cursor-not-allowed"
        )}
      >
        <span
          className={cn(
            "relative grid w-[68px] h-[57px] place-items-center rounded-[45px] transition-all duration-300",
            isActive
              ? "bg-gradient-to-b from-[#007BFF] to-[#0072EB] shadow-[0_7px_0_0_#064C98]"
              : isDone
                ? "bg-gradient-to-b from-[#22C55E] to-[#16A34A] shadow-[0_7px_0_0_#15803D]"
                : "bg-[#D3D6D8] shadow-[0_7px_0_0_#6C757D]",
            isLocked && "opacity-50",
            !isLocked && !isActive && "group-hover:scale-105"
          )}
        >
          {isQuiz ? (
            <span className="text-xl font-bold" style={{ color: iconColor }}>
              ?
            </span>
          ) : (
            <Icon
              className="h-5 w-5"
              fill={iconColor}
              stroke={iconColor}
            />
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
          {label}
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
                {(() => {
                  let sidebarZigzag = 0

                  return milestones.map((milestone, mIdx) => {
                    const isMilestoneActive = currentMilestoneIndex === mIdx
                    const isMilestoneCompleted = mIdx < currentMilestoneIndex
                    const isMilestoneLocked = mIdx > currentMilestoneIndex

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
                            fromStatus={
                              isMilestoneCompleted ? "done" : "locked"
                            }
                            collapsed={!collapsed}
                          />
                        )}

                        <div className="space-y-1">
                          {(() => {
                            const hasCategories = milestone.slides.some(
                              (s) => s.category
                            )
                            if (hasCategories) {
                              const groups = getCategoryGroups(
                                milestone.slides
                              )
                              return groups.map((group, gIdx) => {
                                const status = getCategoryGroupStatus(
                                  group,
                                  mIdx,
                                  currentMilestoneIndex,
                                  currentSlideIndex
                                )
                                const position = sidebarZigzag % 4
                                const side: "left" | "middle" | "right" =
                                  position === 0
                                    ? "left"
                                    : position === 1
                                      ? "middle"
                                      : position === 2
                                        ? "right"
                                        : "middle"
                                sidebarZigzag += 1
                                const isLast = gIdx === groups.length - 1
                                const isActiveGroup = status === "active"

                                return (
                                  <React.Fragment key={group.category}>
                                    <div
                                      ref={
                                        isActiveGroup ? activeSlideRef : null
                                      }
                                    >
                                      <CategoryNode
                                        category={group.category}
                                        count={group.count}
                                        status={status}
                                        collapsed={collapsed}
                                        side={side}
                                        onClick={() =>
                                          handleSlideClick(
                                            mIdx,
                                            group.startIndex
                                          )
                                        }
                                      />
                                    </div>
                                    {!isLast && (
                                      <ConnectorLine
                                        fromStatus={status}
                                        collapsed={!collapsed}
                                      />
                                    )}
                                  </React.Fragment>
                                )
                              })
                            }

                            return milestone.slides.map((slide, sIdx) => {
                              const status = getSlideStatus(
                                mIdx,
                                sIdx,
                                currentMilestoneIndex,
                                currentSlideIndex
                              )

                              const isGoalsSlide =
                                slide.slide_type === "goals"
                              const position = sidebarZigzag % 4
                              const side: "left" | "middle" | "right" =
                                isGoalsSlide
                                  ? "middle"
                                  : position === 0
                                    ? "left"
                                    : position === 1
                                      ? "middle"
                                      : position === 2
                                        ? "right"
                                        : "middle"

                              if (!isGoalsSlide) {
                                sidebarZigzag += 1
                              }
                              const isLastSlide =
                                sIdx === milestone.slides.length - 1
                              const isActiveSlide = status === "active"

                              return (
                                <React.Fragment key={sIdx}>
                                  <div
                                    ref={
                                      isActiveSlide ? activeSlideRef : null
                                    }
                                  >
                                    <SlideNode
                                      slide={slide}
                                      slideIndex={sIdx}
                                      milestoneIndex={mIdx}
                                      side={side}
                                      status={status}
                                      collapsed={collapsed}
                                      onClick={() =>
                                        handleSlideClick(mIdx, sIdx)
                                      }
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
                            })
                          })()}
                        </div>

                        {mIdx < milestones.length - 1 && (
                          <ConnectorLine
                            fromStatus={
                              isMilestoneCompleted ? "done" : "locked"
                            }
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
                  })
                })()}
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
          {/* {collapsed ? (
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
          )} */}
        </div>
      </aside>
    </>
  )
}
