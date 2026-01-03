import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"
import { useLocale } from "next-intl"
import React from "react"

function page() {
  const locale = useLocale()

  return (
    <>
      <AdminPageHeader
        title="pare-articulation-map"
        subTitle="Figma UI Design"
        backHref={`${locale}/admin/instructor/courses`}
        // actions={<CreateCoursesHeaderActions />}
      />
    </>
  )
}

export default page
