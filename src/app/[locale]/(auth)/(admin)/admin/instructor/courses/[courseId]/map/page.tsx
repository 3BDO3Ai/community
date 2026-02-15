"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import { useCourseMap } from "@/hooks/instructor/useCourseMap"
import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"
import Spinner from "@/components/ui/Spinner-1"
import { CourseStructurePreview } from "@/components/admin/topics/course-structure-preview"
import { useLocale, useTranslations } from "next-intl"
import {
  CourseMapFormTopic,
  CourseMapTask,
  TopicLevel
} from "@/types/admin/courses/coursesTypes"

export default function Page() {
  const params = useParams<{ courseId: string }>()
  const courseId = params?.courseId
  const tAddTopic = useTranslations("adminInstructorShell.add-topic")
  const locale = useLocale()

  const query = useCourseMap(courseId)

  const { isLoading, data } = query
  const topics: CourseMapFormTopic[] =
    data?.course?.topics?.map(
      (t: any): CourseMapFormTopic => ({
        ...t,
        tasks: t.tasks
          .filter(
            (task: any): task is CourseMapTask & { id: number } =>
              typeof task.id === "number"
          )
          .map((task: CourseMapTask & { id: number }): CourseMapTask & { id: number } => ({
            ...task,
            id: task.id as number,
            level: (task.level === null || task.level === undefined
              ? "beginner"
              : task.level) as TopicLevel
          }))
      })
    ) ?? []

  return (
    <>
      <AdminPageHeader
        title="pre-articulation-map"
        backHref={`/${locale}/admin/instructor/courses`}
      />

      {isLoading ? (
        <div className="flex items-center justify-center py-4 w-full h-[calc(100vh-150px)] bg-white rounded-md shadow-md">
          <Spinner />
        </div>
      ) : (
        <CourseStructurePreview
          editable={false}
          courseName={data?.course?.title || tAddTopic("untitled-course")}
          topics={topics}
        />
      )}
    </>
  )
}
