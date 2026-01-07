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
import { useCreateCourseMap } from "@/hooks/instructor/useCreateCourseMap"
import toApiTopics from "@/types/toApiTopics"

export default function Page() {
  const locale = useLocale()
  const searchParams = useSearchParams()
  const tAddTopic = useTranslations("adminInstructorShell.add-topic")

  const defaultName = searchParams.get("name") ?? ""
  const defaultValue = searchParams.get("value") ?? ""
  const category_id = searchParams.get("category_id")
  const price = searchParams.get("price")
  console.log({ category_id })

  useForm({
    defaultValues: {
      name: defaultName,
      value: defaultValue ? Number(defaultValue) : undefined,
      category_id: category_id,
      price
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

  const createMap = useCreateCourseMap()

  const onSave = form.handleSubmit((values) => {
    const payload = {
      course: {
        name: defaultName,
        value: defaultValue ? Number(defaultValue) : 0,
        price:
          price !== null && price !== undefined ? Number(price) : undefined,
        category_id: category_id ?? undefined,
        topics: toApiTopics(values.topics)
      }
    }

    createMap.mutate(payload)
  })

  return (
    <>
      <AdminPageHeader
        title="pre-articulation-map"
        subTitle={defaultName}
        actions={
          <CreateCoursesHeaderActions
            onSave={onSave}
            isSaving={createMap.isPending}
          />
        }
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
            topics={topics}
          />
        </div>
      </div>
    </>
  )
}
