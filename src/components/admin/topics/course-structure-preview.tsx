"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible"
import {
  BookOpen,
  ChevronDown,
  Eye,
  FileText,
  Folder,
  Info,
  Lock
} from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { Card, CardContent } from "@/components/ui/Card"
import {
  CourseMapFormTask,
  CourseMapFormTopic,
  TopicLevel
} from "@/types/admin/courses/coursesTypes"
import TaskDetailsModal from "./task-details-modal"
import { Button } from "@/components/ui/button"
import { useParams, useRouter } from "next/navigation"
import nProgress from "nprogress"

function Pill({
  children,
  className
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
        className
      )}
    >
      {children}
    </span>
  )
}

function sumTaskValues(tasks?: Array<{ value: number }>) {
  return (tasks ?? []).reduce((acc, t) => acc + (Number(t.value) || 0), 0)
}

function levelPillClass(level: TopicLevel) {
  switch (level) {
    case "advanced":
      return "bg-[#39E054]/12 text-[#1F7A33] border-[#39E054]/35"
    case "intermediate":
      return "bg-[#FED815]/18 text-[#7A5B00] border-[#FED815]/45"
    case "beginner":
    default:
      return "bg-[#F92339]/12 text-[#A61726] border-[#F92339]/35"
  }
}

function levelMarkerClass(level: TopicLevel) {
  switch (level) {
    case "advanced":
      return "bg-[#39E054]"
    case "intermediate":
      return "bg-[#FED815]"
    case "beginner":
    default:
      return "bg-[#F92339]"
  }
}

export function CourseStructurePreview({
  courseName,
  topics,
  defaultOpen = true,
  className,
  editable,
  viewOnly
}: {
  courseName: string
  topics: CourseMapFormTopic[]
  defaultOpen?: boolean
  className?: string
  editable: boolean
  viewOnly?: boolean
}) {
  const tAddTopic = useTranslations("adminInstructorShell.add-topic")
  const [taskDetailsOpen, setTaskDetailsOpen] = React.useState(false)
  const locale = useLocale()
  const { courseId } = useParams()
  const [selected, setSelected] = React.useState<{
    topicTitle: string
    task: CourseMapFormTask
    taskIndex: number
    topicIndex: number
  } | null>(null)
  const computedCourseValue = React.useMemo(() => {
    return (topics ?? []).reduce((acc, topic) => {
      return acc + sumTaskValues(topic.tasks)
    }, 0)
  }, [topics])
  const onTaskClick = React.useCallback(
    (args: {
      topicTitle: string
      task: CourseMapFormTask
      taskIndex: number
      topicIndex: number
    }) => {
      setSelected(args)
      setTaskDetailsOpen(true)
    },
    []
  )
  console.log({ selected })

  return (
    <Card className={cn("rounded-2xl bg-white shadow-none", className)}>
      <TaskDetailsModal
        open={taskDetailsOpen}
        onOpenChange={setTaskDetailsOpen}
        dir={locale === "ar" ? "rtl" : "ltr"}
        topicTitle={selected?.topicTitle ?? ""}
        courseId={courseId ? Number(courseId) : undefined}
        taskId={selected?.task?.id}
        initialTaskTitle={selected?.task?.name ?? ""}
      />
      <CardContent className="p-4">
        <div className="mb-3 text-base font-semibold text-[#0B3C91]">
          {tAddTopic("course-structure")}
        </div>

        {/* Course header */}
        <div className="mb-4 flex flex-col gap-3 rounded-xl bg-[#FFF7E9] px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary text-white">
              <BookOpen className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <div className="truncate text-base font-semibold text-foreground">
                {courseName}
              </div>
            </div>
          </div>

          <Pill className="w-fit border-transparent bg-secondary/90 text-white">
            {tAddTopic("value")}: {computedCourseValue}
          </Pill>
        </div>

        <div className="space-y-3">
          {topics.length ? (
            topics.map((topic, topicIndex) => (
              <TopicNode
                viewOnly={viewOnly ?? false}
                editable={editable}
                key={`${topic.name}-${topicIndex}`}
                topic={topic}
                topicIndex={topicIndex}
                defaultOpen={defaultOpen}
                onTaskClick={onTaskClick}
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-muted/20 p-6 text-center">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-secondary/15 text-secondary">
                <Info className="h-6 w-6" />
              </div>

              <div className="space-y-1">
                <div className="text-sm font-semibold text-foreground">
                  {tAddTopic("no-topics-added")}
                </div>

                <div className="text-sm text-muted-foreground">
                  {tAddTopic("add-to-see-map")}
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function TopicNode({
  topic,
  topicIndex,
  defaultOpen,
  onTaskClick,
  editable,
  viewOnly
}: {
  topic: CourseMapFormTopic
  topicIndex: number
  defaultOpen: boolean
  editable: boolean
  viewOnly: boolean
  onTaskClick: (args: {
    topicTitle: string
    task: CourseMapFormTask
    taskIndex: number
    topicIndex: number
  }) => void
}) {
  const tAddTopic = useTranslations("adminInstructorShell.add-topic")

  const computedTopicValue = React.useMemo(() => {
    return sumTaskValues(topic.tasks)
  }, [topic.tasks])

  const tasksCount = topic.tasks?.length ?? 0
  const router = useRouter()
  const locale = useLocale()

  const { courseId } = useParams()
  const isClosed = topic.isClosed ?? false

  return (
    <Collapsible defaultOpen={defaultOpen}>
      <div className="relative rounded-2xl px-3 py-3">
        <div className="relative rounded-2xl bg-primary/10 px-3 py-3">
          <div className="absolute start-0 top-3 bottom-3 w-[3px] rounded-full bg-secondary/70" />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CollapsibleTrigger asChild>
              <button
                type="button"
                className="group flex min-w-0 items-center gap-3 text-left"
              >
                <div className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
                  isClosed ? "bg-gray-200" : "bg-white"
                )}>
                  {isClosed ? (
                    <Lock className="h-5 w-5 text-gray-500" />
                  ) : (
                    <Folder className="h-5 w-5 text-foreground" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className={cn(
                      "min-w-0 truncate font-semibold",
                      isClosed ? "text-gray-500" : "text-foreground"
                    )}>
                      {topic.name}
                    </div>
                    {isClosed && (
                      <span className="text-xs text-gray-500 font-normal">(Locked)</span>
                    )}
                  </div>
                </div>

                <ChevronDown className="mt-1 h-4 w-4 shrink-0 opacity-70 group-data-[state=open]:rotate-180" />
              </button>
            </CollapsibleTrigger>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <Pill className="border-border bg-white text-muted-foreground">
                {tAddTopic("value")}: {computedTopicValue}
              </Pill>

              <Pill className="border-border bg-white text-muted-foreground">
                {tAddTopic("tasks")}: {tasksCount}
              </Pill>
            </div>
          </div>
        </div>

        <CollapsibleContent className="mt-3 data-[state=closed]:hidden data-[state=open]:block">
          <div className="relative ms-3 space-y-2 ps-4">
            {topic.tasks?.map((task: CourseMapFormTask, taskIndex: number) => {
              console.log({ task })

              const isClickable = !viewOnly && !isClosed

              return (
                <div
                  key={`${task.name}-${taskIndex}`}
                  role={isClickable ? "button" : undefined}
                  tabIndex={isClickable ? 0 : undefined}
                  onClick={() => {
                    if (viewOnly || isClosed) return
                    if (editable) {
                      onTaskClick({
                        topicTitle: topic.name,
                        task,
                        taskIndex,
                        topicIndex
                      })
                    } else {
                      nProgress.start()
                      router.push(
                        `/${locale}/admin/instructor/courses/${courseId}/${task.id}/preview`
                      )
                    }
                  }}
                  onKeyDown={(e) => {
                    if (!isClickable || isClosed) return
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      if (editable) {
                        onTaskClick({
                          topicTitle: topic.name,
                          task,
                          taskIndex,
                          topicIndex
                        })
                      } else {
                        nProgress.start()
                        router.push(
                          `/${locale}/admin/instructor/courses/${courseId}/${task.id}/preview`
                        )
                      }
                    }
                  }}
                  className={cn(
                    "relative w-full text-left",
                    "rounded-xl px-3 py-2",
                    isClosed ? "bg-gray-50 opacity-70" : "bg-white",
                    isClickable && !isClosed && [
                      "cursor-pointer",
                      "hover:bg-base-gray",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/30"
                    ],
                    isClosed && "cursor-not-allowed"
                  )}
                >
                  <span
                    className={cn(
                      "absolute -start-[15px] top-2 bottom-2 w-[3px] rounded-full",
                      levelMarkerClass(task.level)
                    )}
                  />

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className={cn(
                        "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                        isClosed ? "bg-gray-200" : "bg-[#E7F1FF]"
                      )}>
                        <FileText className={cn(
                          "h-4 w-4",
                          isClosed ? "text-gray-500" : "text-[#0B3C91]"
                        )} />
                      </div>

                      <div className={cn(
                        "min-w-0 truncate font-semibold",
                        isClosed ? "text-gray-500" : "text-[#0B3C91]"
                      )}>
                        {task.name}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      <Pill className="border-transparent bg-[#E7F1FF] text-[#0B3C91]">
                        {tAddTopic("value")}: {task.value}
                      </Pill>

                      <Pill
                        className={cn(
                          "justify-center sm:min-w-[92px]",
                          levelPillClass(task.level)
                        )}
                      >
                        {tAddTopic(task.level ?? "-")}
                      </Pill>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  )
}
