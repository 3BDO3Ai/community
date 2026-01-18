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
import { cn } from "@/lib/utils"
import { getTaskContent } from "@/services/instructor/task-content.api"
import { useQuery } from "@tanstack/react-query"
import { PanelRightOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useSidebar } from "@/components/ui/sidebar"
import { Spinner } from "@/components/ui/Spinner"

function PreviewContent() {
  const params = useParams()
  const courseId = params.courseId ? Number(params.courseId) : undefined
  const taskId = params.taskId ? Number(params.taskId) : undefined
  const t = useTranslations("taskPreview")

  const { setData, sidebarCollapsed, setSidebarCollapsed } = useTaskPreview()
  const {
    setOpen: setAdminSidebarOpen,
    setOpenMobile: setAdminSidebarOpenMobile,
    isMobile
  } = useSidebar()

  const handleOpenMilestoneSidebar = React.useCallback(() => {
    setSidebarCollapsed(false)
    if (isMobile) {
      setAdminSidebarOpenMobile(false)
    } else {
      setAdminSidebarOpen(false)
    }
  }, [
    setSidebarCollapsed,
    isMobile,
    setAdminSidebarOpen,
    setAdminSidebarOpenMobile
  ])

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
    <div
      className={cn(
        "min-h-screen transition-all duration-300 mx-auto",
        "bg-gradient-to-br from-slate-50 via-white to-slate-100/50",
        "lg:pe-[80px]",
        !sidebarCollapsed && "lg:pe-[380px]"
      )}
    >
      <Button
        variant="ghost"
        size="default"
        onClick={handleOpenMilestoneSidebar}
        className={cn(
          "fixed end-0 z-30 lg:hidden",
          "h-8 w-8 rounded-sm shadow-lg",
          "bg-base-gray text-black border-0",
          "hover:bg-primary/90 hover:text-white",
          !sidebarCollapsed && "hidden"
        )}
      >
        <PanelRightOpen className="h-5 w-5" />
      </Button>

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
        <CourseSidebar />
      </div>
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
