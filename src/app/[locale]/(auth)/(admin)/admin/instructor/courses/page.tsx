"use client"

import React from "react"
import {
  ResponsiveDataTable,
  type DataTableColumn,
  type RowAction,
  type DataTableFilterValues
} from "@/components/admin/shared/responsive-data-table"
import { useInstructorCourses } from "@/hooks/instructor/useInstructorCourses"
import { Pencil, Trash2, ExternalLink } from "lucide-react"
import CoursesHeaderActions from "@/components/admin/shared/courses-header-actions"
import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"
import Spinner from "@/components/ui/Spinner"
import { useLocale } from "next-intl"
import { useRouter } from "next/router"

type CourseRow = {
  id: number
  title: string
  status: string
  category: string
  price: string | number
  url: string
}

export default function Page() {
  const locale = useLocale()
  const dir = locale === "ar" ? "rtl" : "ltr"
  const router = useRouter()
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)

  const [filters, setFilters] = React.useState<DataTableFilterValues>({
    q: "",
    status: undefined,
    category: undefined
    // createdAt: { from: undefined, to: undefined }
  })

  const query = useInstructorCourses({
    page,
    pageSize
    // status: filters.status,
    // category: filters.category
    // q: filters.q,
    // from: filters.createdAt?.from,
    // to: filters.createdAt?.to
  })

  const courses: CourseRow[] = query.data?.data?.courses ?? []
  const total = query.data?.data?.summary?.total_courses ?? 0
  const loading = query.isLoading || query.isFetching

  const tableLoading =
    query.isLoading || query.isFetching || (!query.data && !query.isError)

  const columns: DataTableColumn<CourseRow>[] = React.useMemo(
    () => [
      {
        id: "number",
        header: "Number",
        headerClassName: "w-16",
        cellClassName: "w-16 text-muted-foreground",
        cell: (_row, index) => (page - 1) * pageSize + (index + 1)
      },
      { id: "title", header: "Title", accessor: "title" },
      { id: "status", header: "Status", accessor: "status" },
      {
        id: "category",
        header: "Category",
        accessor: "category",
        hideOnMobile: true
      },
      { id: "price", header: "Price", accessor: "price" }
    ],
    [page, pageSize]
  )

  const rowActions = React.useCallback(
    (row: CourseRow): RowAction<CourseRow>[] => [
      {
        label: "edit",
        icon: <Pencil className="h-4 w-4" />,
        onSelect: () => console.log("Edit", row.id)
      },
      {
        label: "view-map",
        icon: <ExternalLink className="h-4 w-4" />,
        href: "kjasnkjn",
        onSelect: () => router.push(`/${4}`)
      },
      {
        label: "delete",
        icon: <Trash2 className="h-4 w-4" />,
        destructive: true,
        separatorBefore: true,
        onSelect: () => console.log("Delete", row.id)
      }
    ],
    []
  )

  return (
    <>
      <AdminPageHeader title="courses" actions={<CoursesHeaderActions />} />

      {loading ? (
        <div className="flex items-center justify-center py-4 w-full h-[calc(100vh-150px)] bg-white rounded-md shadow-md">
          <Spinner />
        </div>
      ) : (
        <ResponsiveDataTable<CourseRow>
          data={courses}
          columns={columns}
          loading={tableLoading}
          getRowId={(r) => r.id}
          direction={dir}
          actionsHeader=""
          // actionsMenuLabel="Course actions"
          actionsTriggerAriaLabel="Open course actions"
          rowActions={rowActions}
          showRowNumbers={false}
          // filters={[
          //   {
          //     id: "q",
          //     type: "text",
          //     label: "Search",
          //     placeholder: "Search by title..."
          //   },
          //   {
          //     id: "status",
          //     type: "select",
          //     label: "Status",
          //     placeholder: "Select status",
          //     options: [
          //       { value: "draft", label: "Draft" },
          //       { value: "published", label: "Published" },
          //       { value: "archived", label: "Archived" }
          //     ]
          //   },
          //   {
          //     id: "category",
          //     type: "select",
          //     label: "Category",
          //     placeholder: "Select category",
          //     options: [
          //       { value: "web", label: "Web" },
          //       { value: "backend", label: "Backend" },
          //       { value: "devops", label: "DevOps" }
          //     ]
          //   }
          //   // { id: "createdAt", type: "dateRange", label: "Created at" },
          // ]}
          filterValues={filters}
          onFilterValuesChange={(next) => {
            setFilters(next)
            setPage(1)
          }}
          showClearFilters
          clearFiltersLabel="Clear"
          pagination={{
            page,
            pageSize,
            total,
            onPageChange: setPage,
            onPageSizeChange: (n) => {
              setPage(1)
              setPageSize(n)
            },
            manual: true
          }}
        />
      )}
    </>
  )
}
