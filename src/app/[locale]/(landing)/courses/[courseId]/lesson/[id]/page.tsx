"use client"

import * as React from "react"
import Image from "next/image"
import { useParams } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { useRouter } from "@/i18n/routing"
import { SidebarProvider } from "@/components/ui/sidebar"
import { Spinner } from "@/components/ui/Spinner"
import CourseContent from "@/components/admin/shared/course-preview/course-content"
import CourseSidebar from "@/components/admin/shared/course-preview/course-sidebar"
import ProgressBar from "@/components/admin/shared/course-preview/progress-bar"
import {
  TaskPreviewProvider,
  useTaskPreview
} from "@/components/admin/shared/course-preview/task-preview-context"
import { getStudentLessonContent, AccessDeniedError } from "@/services/student/lesson.api"
import {
  getStudentCourseContent,
  StudentCourseContent,
  markCourseComplete,
  updateStudentTaskMilestone,
  addStudentStar,
} from "@/services/student/student-content.api"
import { addStudentPoints, getStudentCourses } from "@/services/student/dashboard.api"
import { getCourseDetails } from "@/services/public/course.api"
import { PurchaseCourseModal } from "@/components/Landing/dialogs/PurchaseCourseModal"
import CourseCompletionScreen from "@/components/admin/shared/course-preview/course-completion-screen"

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isAccessDenied(err: unknown): err is AccessDeniedError {
  return (err as AccessDeniedError)?.code === "NOT_ENROLLED"
}

type LessonRewardState = {
  starAwarded: boolean
  pointsAwarded: boolean
}

function RewardToastCard({
  icon,
  title,
  subtitle,
  tone = "blue",
}: {
  icon: string
  title: string
  subtitle: string
  tone?: "blue" | "yellow"
}) {
  const toneStyles =
    tone === "yellow"
      ? {
          bg: "bg-[rgba(255,229,42,0.18)]",
          border: "border-[#f3c740]",
          title: "text-[#0d0d0d]",
          subtitle: "text-[#7a7a7a]",
        }
      : {
          bg: "bg-[rgba(0,39,178,0.10)]",
          border: "border-[#9fb2f6]",
          title: "text-[#0d0d0d]",
          subtitle: "text-[#7a7a7a]",
        }

  return (
    <div className="rounded-2xl border border-[#e6e6e6] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.08)] px-4 py-3 min-w-[260px]">
      <div className="flex items-center gap-3">
        <div className={`h-11 w-11 rounded-full border flex items-center justify-center ${toneStyles.bg} ${toneStyles.border}`}>
          <Image src={icon} alt="Reward" width={24} height={24} />
        </div>
        <div className="min-w-0">
          <p className={`font-montserrat text-base font-semibold leading-none ${toneStyles.title}`}>
            {title}
          </p>
          <p className={`font-montserrat text-xs mt-1 ${toneStyles.subtitle}`}>
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Inner component (needs TaskPreviewContext) ────────────────────────────────

function LessonContent() {
  const router = useRouter()
  const params = useParams<{ courseId: string; id: string }>()
  const courseId = params?.courseId
  const lessonId = params?.id
  const { setData, isCompleted, currentMilestone } = useTaskPreview()
  const queryClient = useQueryClient()

  const [purchaseOpen, setPurchaseOpen] = React.useState(false)
  const [isSubmittingCompletion, setIsSubmittingCompletion] = React.useState(false)
  const lastSyncedMilestoneIdRef = React.useRef<number | null>(null)
  const completionHandledRef = React.useRef(false)
  const rewardingCompletionRef = React.useRef(false)

  React.useEffect(() => {
    completionHandledRef.current = false
  }, [lessonId])

  // 1. Fetch course structure (sidebar / title)
  const courseQuery = useQuery({
    queryKey: ["student-course-content", courseId],
    queryFn: () => getStudentCourseContent(courseId!),
    enabled: !!courseId,
    retry: false,
    staleTime: 30_000,
  })

  // 2. Fetch task / lesson content (milestones + slides)
  const taskQuery = useQuery({
    queryKey: ["student-task-content", courseId, lessonId],
    queryFn: () => getStudentLessonContent(courseId!, lessonId!),
    enabled: !!courseId && !!lessonId,
    retry: false,
    staleTime: 0,
    refetchOnMount: "always",
  })

  // 3a. Check enrollment via dashboard courses list (uses cache if user visited dashboard)
  const enrolledQuery = useQuery({
    queryKey: ["student", "dashboard", "courses", 1],
    queryFn: () => getStudentCourses(1),
    staleTime: 5 * 60 * 1000,
    enabled: !!courseId,
  })
  // null = loading, true = enrolled, false = not enrolled
  const isCourseEnrolled: boolean | null =
    enrolledQuery.data == null
      ? null
      : (enrolledQuery.data.courses ?? []).some(
          (c: { id: number }) => String(c.id) === String(courseId)
        )

  // 3b. Only treat access errors as "not enrolled" when enrollment status is confirmed false
  const notEnrolled =
    isCourseEnrolled !== true &&
    (isAccessDenied(taskQuery.error) || isAccessDenied(courseQuery.error))
  const publicCourseQuery = useQuery({
    queryKey: ["public-course", courseId],
    queryFn: () => getCourseDetails(courseId!),
    enabled: !!courseId && notEnrolled,
    staleTime: 60_000,
  })

  // 4. Always fetch details-no-slides as a fallback source for ordered lessons.
  const detailsQuery = useQuery({
    queryKey: ["course-details-no-slides", courseId],
    queryFn: () => getCourseDetails(courseId!),
    enabled: !!courseId,
    retry: false,
    staleTime: 60_000,
  })

  // Auto-open purchase modal when access is denied
  React.useEffect(() => {
    if (notEnrolled) {
      setPurchaseOpen(true)
    }
  }, [notEnrolled])

  // Push task data into the preview context
  React.useEffect(() => {
    if (!taskQuery.data) return
    const d = taskQuery.data

    console.log("[LessonPage] task data keys:", Object.keys(d))

    if (d?.milestones) {
      setData({
        milestones: d.milestones as any,
        goals: (d.goals as string[]) ?? [],
        taskName: (d.taskName as string) ?? "",
        initialMilestoneId:
          d.currentMilestoneId == null ? null : Number(d.currentMilestoneId),
        studentStars: Number(d.studentStars ?? 0),
      })
    }
  }, [taskQuery.data, setData])

  // Persist milestone progress whenever learner reaches a new milestone.
  React.useEffect(() => {
    const milestoneId =
      typeof currentMilestone?.id === "number" ? currentMilestone.id : null

    if (!courseId || !lessonId || !milestoneId || milestoneId <= 0) return
    if (lastSyncedMilestoneIdRef.current === milestoneId) return

    // Skip the first sync if backend already reports this milestone as current.
    if (
      lastSyncedMilestoneIdRef.current == null &&
      taskQuery.data?.currentMilestoneId === milestoneId
    ) {
      lastSyncedMilestoneIdRef.current = milestoneId
      return
    }

    updateStudentTaskMilestone(courseId, lessonId, milestoneId)
      .then(() => {
        lastSyncedMilestoneIdRef.current = milestoneId
      })
      .catch((error) => {
        console.error("[LessonPage] failed to sync milestone", error)
      })
  }, [courseId, lessonId, currentMilestone?.id, taskQuery.data?.currentMilestoneId])

  // ── Course info for the header and modal ────────────────────────────────────
  const courseInfo: StudentCourseContent | null =
    !isAccessDenied(courseQuery.error) ? (courseQuery.data ?? null) : null
  const publicCourse = publicCourseQuery.data ?? null

  const courseTitle =
    courseInfo?.title ??
    publicCourse?.title ??
    (taskQuery.error as AccessDeniedError)?.courseTitle ??
    ""

  const orderedTaskIds = React.useMemo(() => {
    const topics = (courseInfo?.topics ?? []) as Array<{
      order?: number
      tasks?: Array<{ id?: number; order?: number }>
      lessons?: Array<{ id?: number; order?: number }>
    }>

    const fromStudentContent = topics
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .flatMap((topic) =>
        ((topic.tasks ?? topic.lessons) ?? [])
          .slice()
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .map((task) => Number(task.id))
          .filter((id) => Number.isFinite(id) && id > 0)
      )

    if (fromStudentContent.length > 0) return fromStudentContent

    const chapters = ((detailsQuery.data as unknown as {
      chapters?: Array<{ order?: number; lessons?: Array<{ id?: number; order?: number }> }>
    })?.chapters ?? [])

    return chapters
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .flatMap((chapter) =>
        (chapter.lessons ?? [])
          .slice()
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .map((lesson) => Number(lesson.id))
          .filter((id) => Number.isFinite(id) && id > 0)
      )
  }, [courseInfo?.topics, detailsQuery.data])

  const nextLessonId = React.useMemo(() => {
    const currentId = Number(lessonId)
    if (!Number.isFinite(currentId) || orderedTaskIds.length === 0) return null
    const currentIndex = orderedTaskIds.findIndex((id) => id === currentId)
    if (currentIndex < 0) return null
    return orderedTaskIds[currentIndex + 1] ?? null
  }, [lessonId, orderedTaskIds])

  // Completing a lesson should go to the next lesson; only final lesson marks full course complete.
  React.useEffect(() => {
    if (!isCompleted || !courseId || completionHandledRef.current) return

    completionHandledRef.current = true

    const awardCompletionRewards = async (
      rewardState: LessonRewardState
    ): Promise<{ state: LessonRewardState; rewardedAny: boolean }> => {
      if (rewardingCompletionRef.current) {
        return { state: rewardState, rewardedAny: false }
      }

      rewardingCompletionRef.current = true
      let rewardedAny = false
      const nextState: LessonRewardState = { ...rewardState }
      try {
        if (!nextState.starAwarded) {
          try {
          const starPayload = await addStudentStar(Number(courseId), "Task completion")
          rewardedAny = true
          nextState.starAwarded = true

          setData((prev) => {
            if (!prev) return prev
            return {
              ...prev,
              studentStars: Number(starPayload.student_stars ?? Number(prev.studentStars ?? 0) + 1),
            }
          })

          toast.custom(
            () => (
              <RewardToastCard
                icon="/icons/achievements/Star.svg"
                title="+1 Star"
                subtitle="Task completed"
                tone="yellow"
              />
            ),
            { duration: 3200 }
          )
          } catch (starError) {
            console.error("[LessonPage] failed to add completion star", starError)
            toast.error("Failed to add star reward")
          }
        }

        if (!nextState.pointsAwarded) {
          try {
          await addStudentPoints({
            points: 20,
            reason: "Task completion reward",
          })
          rewardedAny = true
          nextState.pointsAwarded = true

          toast.custom(
            () => (
              <RewardToastCard
                icon="/icons/achievements/point.svg"
                title="+20 Points"
                subtitle="Full task completion"
                tone="blue"
              />
            ),
            { duration: 3600 }
          )
          } catch (pointsError) {
            console.error("[LessonPage] failed to add completion points", pointsError)
            toast.error("Failed to add points reward")
          }
        }

        if (rewardedAny) {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: ["student", "dashboard", "points"] }),
            queryClient.invalidateQueries({ queryKey: ["student-task-content", courseId, lessonId] }),
          ])
        }
      } catch (error) {
        console.error("[LessonPage] failed to award completion rewards", error)
      } finally {
        rewardingCompletionRef.current = false
      }

      return { state: nextState, rewardedAny }
    }

    const completeFlow = async () => {
      const completedKey = `completed_lessons:${courseId}`
      const rewardsKey = `lesson_rewards:${courseId}`
      const lessonNum = Number(lessonId)
      let existing: number[] = []
      let rewardsMap: Record<string, LessonRewardState> = {}

      try {
        existing = JSON.parse(localStorage.getItem(completedKey) || "[]") as number[]
      } catch {
        existing = []
      }

      try {
        rewardsMap = JSON.parse(localStorage.getItem(rewardsKey) || "{}") as Record<string, LessonRewardState>
      } catch {
        rewardsMap = {}
      }

      const alreadyCompleted = existing.includes(lessonNum)
      const rewardState = rewardsMap[String(lessonNum)] ?? {
        starAwarded: false,
        pointsAwarded: false,
      }

      const rewardResult = await awardCompletionRewards(rewardState)
      rewardsMap[String(lessonNum)] = rewardResult.state

      try {
        localStorage.setItem(rewardsKey, JSON.stringify(rewardsMap))
      } catch {
        // ignore localStorage failure
      }

      if (!alreadyCompleted) {
        try {
          existing.push(lessonNum)
          localStorage.setItem(completedKey, JSON.stringify(existing))
        } catch {
          // ignore localStorage failure
        }
      }

      if (nextLessonId) {
        router.push(`/courses/${courseId}/lesson/${nextLessonId}` as Parameters<typeof router.push>[0])
        return
      }

      const backendCurrentTaskId = Number(
        (detailsQuery.data as unknown as { current_task?: { id?: number } })?.current_task?.id
      )
      const currentLessonId = Number(lessonId)

      if (
        Number.isFinite(backendCurrentTaskId) &&
        backendCurrentTaskId > 0 &&
        backendCurrentTaskId !== currentLessonId
      ) {
        router.push(`/courses/${courseId}/lesson/${backendCurrentTaskId}` as Parameters<typeof router.push>[0])
        return
      }

      setIsSubmittingCompletion(true)
      markCourseComplete(courseId).finally(() => setIsSubmittingCompletion(false))
    }

    void completeFlow()
  }, [isCompleted, courseId, nextLessonId, router, detailsQuery.data, lessonId, queryClient])

  // ── Loading state ───────────────────────────────────────────────────────────
  const isLoading = taskQuery.isLoading || (courseQuery.isLoading && !notEnrolled)
  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  // ── Access denied ────────────────────────────────────────────────────────────
  if (notEnrolled) {
    return (
      <>
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#f2f2f2] px-4 select-none">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
            {/* Top accent bar */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#0027B2] via-[#007BFF] to-[#0027B2]" />

            <div className="flex flex-col items-center gap-5 px-8 py-10 text-center">
              {/* Lock icon */}
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-[#EEF4FF] border border-[#C7DAFF]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-7 h-7 text-[#0027B2]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>

              {/* Course title */}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#007BFF]">
                  Access Required
                </p>
                <h2 className="text-xl font-bold text-slate-900 leading-snug">
                  {courseTitle || "Course Access Required"}
                </h2>
                <p className="text-sm text-slate-500 max-w-[280px] mx-auto leading-relaxed">
                  Purchase this course to unlock all lessons and interactive exercises.
                </p>
              </div>

              {/* CTA */}
              <button
                onClick={() => setPurchaseOpen(true)}
                className="mt-2 w-full h-[48px] rounded-xl bg-[#0027B2] hover:bg-[#001d8a] text-white font-semibold text-sm transition-colors"
              >
                Unlock Course
              </button>

              {/* Back link */}
              <a
                href={`/en/courses/${courseId}`}
                className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
              >
                ← Back to course page
              </a>
            </div>
          </div>
        </div>

        <PurchaseCourseModal
          open={purchaseOpen}
          onOpenChange={setPurchaseOpen}
          courseId={courseId!}
          courseTitle={courseTitle || publicCourse?.title}
          courseImage={publicCourse?.image}
          courseThumbnail={publicCourse?.thumbnail}
          price={publicCourse?.price ?? undefined}
          priceWithDiscount={publicCourse?.price_with_discount ?? undefined}
          instructorName={publicCourse?.teacher?.full_name}
          studentsCount={publicCourse?.students_count}
          rate={publicCourse?.rate}
        />
      </>
    )
  }

  // ── Generic error ────────────────────────────────────────────────────────────
  if (taskQuery.isError) {
    const msg = (taskQuery.error as Error)?.message ?? "Failed to load lesson"
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-medium text-slate-900">{msg}</p>
          <p className="text-sm text-slate-500 mt-1">Please try again later.</p>
        </div>
      </div>
    )
  }

  // ── Completed ────────────────────────────────────────────────────────────────
  if (isCompleted && !nextLessonId) {
    return (
      <CourseCompletionScreen
        taskName={courseTitle || taskQuery.data?.taskName}
        courseId={courseId!}
        isSubmitting={isSubmittingCompletion}
      />
    )
  }

  // ── Success ──────────────────────────────────────────────────────────────────
  return (
    <div className="w-full flex-1 flex flex-col">
      <div className="flex flex-col lg:flex-row gap-3 flex-1">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col bg-white rounded-lg shadow-sm">
          <ProgressBar />
          <CourseContent />
        </div>

        {/* Sidebar */}
        <CourseSidebar />
      </div>
    </div>
  )
}

// Mounted on client only to avoid hydration mismatch from browser-extension
// injected elements (e.g. Grammarly) and client-only providers.
function ClientOnly({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])
  if (!mounted) return null
  return <>{children}</>
}

export default function StudentLessonPage() {
  return (
    <ClientOnly>
      <div className="flex flex-col flex-1 p-2">
        <SidebarProvider defaultOpen={false}>
          <TaskPreviewProvider>
            <LessonContent />
          </TaskPreviewProvider>
        </SidebarProvider>
      </div>
    </ClientOnly>
  )
}
