import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"
import CreateCoursesHeaderActions from "@/components/admin/shared/create-ourses-header-actions"
import TopicsTasksForm from "@/components/admin/topics/topics-tasks-form"
import { useLocale } from "next-intl"
import React from "react"

function page() {
  const locale = useLocale()
  return (
    <>
      <AdminPageHeader
        title="pre-articulation-map"
        subTitle="Figma UI Design"
        actions={<CreateCoursesHeaderActions />}
        backHref={`${locale}/admin/instructor/courses`}
      />
      <div className="flex flex-col lg:flex-row w-full gap-2">
        <div className="w-full bg-white rounded-lg shadow-sm p-4">
          <TopicsTasksForm />
        </div>
        <div className="w-full">right</div>
      </div>
    </>
  )
}

export default page
