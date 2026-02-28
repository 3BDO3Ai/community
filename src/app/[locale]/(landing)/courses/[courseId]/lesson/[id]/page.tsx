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
import { getStudentLessonContent } from "@/services/student/lesson.api"

function LessonContent() {
  const params = useParams<{ courseId: string; id: string }>()
  const courseId = params?.courseId
  const lessonId = params?.id
  const { setData } = useTaskPreview()

  const query = useQuery({
    queryKey: ["student-lesson-content", courseId, lessonId],
    queryFn: () => getStudentLessonContent(courseId!, lessonId!),
    enabled: !!courseId && !!lessonId,
    staleTime: 0,
    refetchOnMount: "always"
  })

  React.useEffect(() => {
    if (!query.data) return
    const d = query.data as any
    console.log('[LessonPage] query.data keys:', Object.keys(d))

    // Try all known response shapes
    const task =
      d?.task ??                   // { task: { milestones, goals } }
      d?.data?.task ??             // { data: { task: { ... } } }
      (d?.milestones ? d : null)   // milestones at root level

    console.log('[LessonPage] resolved task:', task ? Object.keys(task) : 'null')

    if (task?.milestones) {
      setData({
        milestones: task.milestones,
        goals: task.goals ?? [],
        taskName: task.name ?? ''
      })
    }
  }, [query.data, setData])

  if (query.isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  if (query.isError) {
    const msg = (query.error as any)?.message ?? 'Failed to load lesson'
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-medium text-slate-900">{msg}</p>
          <p className="text-sm text-slate-500 mt-1">Please try again later.</p>
        </div>
      </div>
    )
  }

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
