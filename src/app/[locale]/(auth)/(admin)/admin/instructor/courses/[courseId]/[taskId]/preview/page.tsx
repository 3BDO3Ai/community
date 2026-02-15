"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import CourseContent from "@/components/admin/shared/course-preview/course-content"
import CourseSidebar from "@/components/admin/shared/course-preview/course-sidebar"
import ProgressBar from "@/components/admin/shared/course-preview/progress-bar"
import {
  TaskPreviewProvider,
  useTaskPreview
} from "@/components/admin/shared/course-preview/task-preview-context"
import { getTaskContent } from "@/services/instructor/task-content.api"
import { useQuery } from "@tanstack/react-query"
import { SidebarProvider } from "@/components/ui/sidebar"
import { Spinner } from "@/components/ui/Spinner"

function PreviewContent() {
  const params = useParams()
  const courseId = params.courseId ? Number(params.courseId) : undefined
  const taskId = params.taskId ? Number(params.taskId) : undefined
  const t = useTranslations("taskPreview")

  const { setData } = useTaskPreview()

  const query = useQuery({
    queryKey: ["task-preview-content", courseId, taskId],
    queryFn: () => getTaskContent(String(courseId!), String(taskId!)),
    enabled: !!courseId && !!taskId,
    staleTime: 0,
    refetchOnMount: "always"
  })

  React.useEffect(() => {
    const task = query.data?.task
    if (task?.milestones) {
      setData({
        milestones: task.milestones,
        goals: task.goals ?? [],
        taskName: task.name ?? ""
      })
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
            {t("failedToLoad")}
          </p>
          <p className="text-sm text-slate-500">{t("tryAgainLater")}</p>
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

export default function Page() {
  return (
    <SidebarProvider defaultOpen={false}>
      <TaskPreviewProvider>
        <PreviewContent />
      </TaskPreviewProvider>
    </SidebarProvider>
  )
}
