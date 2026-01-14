"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import CourseContent from "@/components/admin/shared/course-preview/course-content"
import CourseSidebar from "@/components/admin/shared/course-preview/course-sidebar"
import ProgressBar from "@/components/admin/shared/course-preview/progress-bar"
import {
  TaskPreviewProvider,
  useTaskPreview
} from "@/components/admin/shared/course-preview/task-preview-context"
import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"
import { getTaskContent } from "@/services/instructor/task-content.api"
import { useQuery } from "@tanstack/react-query"

function PreviewContent() {
  const params = useParams()
  const courseId = params.courseId ? Number(params.courseId) : undefined
  const taskId = params.taskId ? Number(params.taskId) : undefined

  const { setData, sidebarCollapsed } = useTaskPreview()

  const query = useQuery({
    queryKey: ["task-preview-content", courseId, taskId],
    queryFn: () => getTaskContent(courseId!, taskId!),
    enabled: !!courseId && !!taskId,
    staleTime: 0,
    refetchOnMount: "always"
  })

  React.useEffect(() => {
    const task = query.data?.data?.task
    if (task?.milestones) {
      setData({ milestones: task.milestones })
    }
  }, [query.data, setData])

  if (query.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  if (query.isError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-medium text-slate-900">
            Failed to load task
          </p>
          <p className="text-sm text-slate-500">Please try again later</p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "min-h-screen transition-all duration-300",
        "bg-gradient-to-br from-slate-50 via-white to-slate-100/50",
        sidebarCollapsed ? "pe-[80px]" : "pe-[380px]"
      )}
    >
      {/* Main Content Area */}
      <div
        className={cn(
          "flex flex-col min-h-screen",
          "bg-white",
          "shadow-[0_0_50px_-12px_rgba(0,0,0,0.12)]",
          "transition-all duration-300"
        )}
      >
        <ProgressBar />
        <div className="flex-1 overflow-y-auto">
          <CourseContent />
        </div>
      </div>

      {/* Sidebar - Fixed Position */}
      <CourseSidebar />
    </div>
  )
}

export default function Page() {
  return (
    <TaskPreviewProvider>
      <PreviewContent />
    </TaskPreviewProvider>
  )
}
