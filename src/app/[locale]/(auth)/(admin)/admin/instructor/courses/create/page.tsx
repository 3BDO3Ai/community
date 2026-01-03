import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"
import CreateCoursesHeaderActions from "@/components/admin/shared/create-ourses-header-ations"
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
    </>
  )
}

export default page
