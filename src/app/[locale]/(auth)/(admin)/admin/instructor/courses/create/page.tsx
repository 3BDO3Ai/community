"use client"

import * as React from "react"
import { useForm, useWatch } from "react-hook-form"
import { useLocale, useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"

import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"
import CreateCoursesHeaderActions from "@/components/admin/shared/create-ourses-header-actions"
import TopicsTasksForm, {
  type FormValues
} from "@/components/admin/topics/topics-tasks-form"
import { CourseStructurePreview } from "@/components/admin/topics/course-structure-preview"

export default function Page() {
  const locale = useLocale()
  const searchParams = useSearchParams()
  const tAddTopic = useTranslations("adminInstructorShell.add-topic")

  const defaultName = searchParams.get("name") ?? ""
  const defaultValue = searchParams.get("value") ?? ""

  useForm({
    defaultValues: {
      name: defaultName,
      value: defaultValue ? Number(defaultValue) : undefined
    }
  })

  const form = useForm<FormValues>({
    defaultValues: { topics: [] },
    mode: "onChange"
  })

  const topics = useWatch({
    control: form.control,
    name: "topics"
  })

  return (
    <>
      <AdminPageHeader
        title="pre-articulation-map"
        subTitle={defaultName}
        actions={<CreateCoursesHeaderActions />}
        backHref={`/${locale}/admin/instructor/courses`}
      />

      <div className="flex flex-col lg:flex-row w-full gap-2">
        <div className="w-full bg-white rounded-lg shadow-sm p-4">
          <TopicsTasksForm form={form} />
        </div>

        <div className="w-full bg-white rounded-lg">
          <CourseStructurePreview
            courseName={defaultName || tAddTopic("untitled-course")}
            courseValue={50}
            topics={[
              {
                name: "topic 1",
                value: 2,
                tasks: [
                  { name: "task1", level: "beginner", value: 2 },
                  { name: "task2", level: "intermediate", value: 3 },
                  { name: "task3", level: "advanced", value: 3 }
                ]
              },
              {
                name: "topic 2",
                value: 5,
                tasks: [
                  { name: "task 1", level: "beginner", value: 2 },
                  { name: "task 2", level: "intermediate", value: 4 },
                  { name: "task3", level: "advanced", value: 5 }
                ]
              }
            ]}
          />
        </div>
      </div>
    </>
  )
}
