"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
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
import { getStudentCourseContent, StudentCourseContent, markCourseComplete } from "@/services/student/student-content.api"
import { getCourseDetails } from "@/services/public/course.api"
import { PurchaseCourseModal } from "@/components/Landing/dialogs/PurchaseCourseModal"
import CourseCompletionScreen from "@/components/admin/shared/course-preview/course-completion-screen"

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isAccessDenied(err: unknown): err is AccessDeniedError {
  return (err as AccessDeniedError)?.code === "NOT_ENROLLED"
}

// ─── Inner component (needs TaskPreviewContext) ────────────────────────────────

function LessonContent() {
  const params = useParams<{ courseId: string; id: string }>()
  const courseId = params?.courseId
  const lessonId = params?.id
  const { setData, isCompleted } = useTaskPreview()

  const [purchaseOpen, setPurchaseOpen] = React.useState(false)
  const [isSubmittingCompletion, setIsSubmittingCompletion] = React.useState(false)

  // Call the completion API once when the user finishes all slides
  React.useEffect(() => {
    if (!isCompleted || !courseId) return
    setIsSubmittingCompletion(true)
    markCourseComplete(courseId).finally(() => setIsSubmittingCompletion(false))
  }, [isCompleted, courseId])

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

  // 3. If not enrolled, also fetch public course info for price / modal data
  const notEnrolled = isAccessDenied(taskQuery.error) || isAccessDenied(courseQuery.error)
  const publicCourseQuery = useQuery({
    queryKey: ["public-course", courseId],
    queryFn: () => getCourseDetails(courseId!),
    enabled: !!courseId && notEnrolled,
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
      })
    }
  }, [taskQuery.data, setData])

  // ── Course info for the header and modal ────────────────────────────────────
  const courseInfo: StudentCourseContent | null =
    !isAccessDenied(courseQuery.error) ? (courseQuery.data ?? null) : null
  const publicCourse = publicCourseQuery.data ?? null

  const courseTitle =
    courseInfo?.title ??
    publicCourse?.title ??
    (taskQuery.error as AccessDeniedError)?.courseTitle ??
    ""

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
        {/* Blurred placeholder so the page isn't blank */}
        <div className="min-h-[60vh] flex items-center justify-center select-none">
          <div className="text-center space-y-3">
            <p className="text-2xl font-semibold text-slate-700">
              {courseTitle || "Course Access Required"}
            </p>
            <p className="text-slate-500 text-sm max-w-xs mx-auto">
              Purchase this course to unlock all lessons and interactive exercises.
            </p>
          </div>
        </div>

        <PurchaseCourseModal
          open={purchaseOpen}
          onOpenChange={setPurchaseOpen}
          courseId={courseId!}
          courseTitle={courseTitle || publicCourse?.title}
          courseImage={publicCourse?.image}
          courseThumbnail={publicCourse?.thumbnail}
          price={publicCourse?.price}
          priceWithDiscount={publicCourse?.price_with_discount}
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
  if (isCompleted) {
    return (
      <CourseCompletionScreen
        taskName={taskQuery.data?.taskName || courseTitle}
        courseId={courseId!}
        isSubmitting={isSubmittingCompletion}
      />
    )
  }

  // ── Success ──────────────────────────────────────────────────────────────────
  return (
    <div className="w-full flex-1 flex flex-col">
      {/* Course title breadcrumb */}
      {courseTitle && (
        <div className="px-2 pb-2">
          <p className="text-sm text-slate-500 font-medium truncate">{courseTitle}</p>
        </div>
      )}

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
