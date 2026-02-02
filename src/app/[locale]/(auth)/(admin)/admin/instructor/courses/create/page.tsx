"use client"

import * as React from "react"
import { useForm, useWatch } from "react-hook-form"
import { useLocale, useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"

import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"
import CreateCoursesHeaderActions from "@/components/admin/shared/create-ourses-header-actions"
import TopicsTasksForm from "@/components/admin/topics/topics-tasks-form"
import { CourseStructurePreview } from "@/components/admin/topics/course-structure-preview"
import { useCreateCourseMap } from "@/hooks/instructor/useCreateCourseMap"
import toApiTopics from "@/types/toApiTopics"
import { CourseMapFormValues } from "@/types/admin/courses/coursesTypes"

export default function Page() {
  const locale = useLocale()
  const searchParams = useSearchParams()
  const tAddTopic = useTranslations("adminInstructorShell.add-topic")

  const defaultName = searchParams.get("name") ?? ""
  const category_id = searchParams.get("category_id") ?? undefined
  const priceParam = searchParams.get("price")
  const defaultPrice = priceParam ? Number(priceParam) : 0

  const form = useForm<CourseMapFormValues>({
    defaultValues: {
      name: defaultName,
      category_id,
      price: Number.isFinite(defaultPrice) ? defaultPrice : 0,
      topics: []
    },
    mode: "onChange"
  })

  const topics =
    useWatch({
      control: form.control,
      name: "topics"
    }) ?? []

  const createMap = useCreateCourseMap(locale)

  const onSave = form.handleSubmit((values) => {
    const topicsWithComputedValue = (values.topics ?? []).map((topic) => {
      const computedTopicValue = (topic.tasks ?? []).reduce((s, task) => {
        const v = Number(task.value)
        return s + (Number.isFinite(v) ? v : 0)
      }, 0)

      return {
        ...topic,
        type: "slide_lesson",
        value: computedTopicValue
      }
    })

    const computedCourseValue = topicsWithComputedValue.reduce(
      (s, t) => s + (Number(t.value) || 0),
      0
    )

    const payload = {
      course: {
        name: values.name?.trim() || defaultName,
        value: computedCourseValue,
        price: Number(values.price) || 0,
        category_id: values.category_id ?? category_id,
        topics: toApiTopics(topicsWithComputedValue)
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

      <div className="flex w-full flex-col gap-2 lg:flex-row">
        <div className="w-full rounded-lg bg-white p-4 shadow-sm">
          <TopicsTasksForm form={form} />
        </div>

        <div className="w-full rounded-lg bg-white">
          <CourseStructurePreview
            editable={false}
            viewOnly={true}
            courseName={defaultName || tAddTopic("untitled-course")}
            topics={topics}
          />
        </div>
      </div>
    </>
  )
}
