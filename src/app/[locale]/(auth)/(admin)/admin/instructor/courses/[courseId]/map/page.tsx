"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import { useCourseMap } from "@/hooks/instructor/useCourseMap"
import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"
import Spinner from "@/components/ui/Spinner"
import { CourseStructurePreview } from "@/components/admin/topics/course-structure-preview"
import { Topic, TopicLevel } from "@/services/instructor/course-map.api"
import { useTranslations } from "next-intl"
import { Task } from "@/components/admin/topics/topics-tasks-form"

export default function Page() {
  const params = useParams<{ courseId: string }>()
  const courseId = params?.courseId
  const tAddTopic = useTranslations("adminInstructorShell.add-topic")

  const query = useCourseMap(courseId)

  const { isLoading, isError, data } = query
  const topics: Topic[] =
    data?.course?.topics?.map(
      (t): Topic => ({
        ...t,
        tasks: t.tasks.map(
          (task): Task => ({
            ...task,
            level: (task.level === null || task.level === undefined
              ? "beginner"
              : task.level) as TopicLevel
          })
        )
      })
    ) ?? []

  return (
    <>
      <AdminPageHeader />

      {isLoading ? (
        <div className="flex items-center justify-center py-4 w-full h-[calc(100vh-150px)] bg-white rounded-md shadow-md">
          <Spinner />
        </div>
      ) : (
        <CourseStructurePreview
          courseName={data?.course.name || tAddTopic("untitled-course")}
          topics={topics}
        />
      )}
    </>
  )
}
