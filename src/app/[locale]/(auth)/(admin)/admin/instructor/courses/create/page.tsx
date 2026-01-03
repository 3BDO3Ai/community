"use client"

import * as React from "react"
import { useForm, useWatch } from "react-hook-form"
import { useLocale } from "next-intl"

import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"
import CreateCoursesHeaderActions from "@/components/admin/shared/create-ourses-header-actions"
import TopicsTasksForm, {
  type FormValues
} from "@/components/admin/topics/topics-tasks-form"

export default function Page() {
  const locale = useLocale()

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
        subTitle="Figma UI Design"
        actions={<CreateCoursesHeaderActions />}
        backHref={`/${locale}/admin/instructor/courses`}
      />

      <div className="flex flex-col lg:flex-row w-full gap-2">
        <div className="w-full bg-white rounded-lg shadow-sm p-4">
          {/* ✅ pass the form down */}
          <TopicsTasksForm form={form} />
        </div>

        <div className="w-full bg-white rounded-lg shadow-sm p-4">
          {/* ✅ use topics here */}
          <pre className="text-xs overflow-auto">
            {JSON.stringify(topics, null, 2)}
          </pre>
        </div>
      </div>
    </>
  )
}
