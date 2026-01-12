"use client"

import React from "react"
import {
  ResponsiveDataTable,
  type DataTableColumn,
  type RowAction,
  type DataTableFilterValues
} from "@/components/admin/shared/responsive-data-table"
import { useInstructorCourses } from "@/hooks/instructor/useInstructorCourses"
import {
  Pencil,
  Trash2,
  ExternalLink,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Eye
} from "lucide-react"
import CoursesHeaderActions from "@/components/admin/shared/courses-header-actions"
import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"
import Spinner from "@/components/ui/Spinner-1"
import { useLocale } from "next-intl"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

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

  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)

  const [filters, setFilters] = React.useState<DataTableFilterValues>({
    q: "",
    status: undefined,
    category: undefined
  })

  const query = useInstructorCourses({
    page,
    pageSize
  })

  const courses: CourseRow[] = query.data?.data?.courses ?? []
  const total = query.data?.data?.pagination?.total ?? 0

  const initialLoading = query.isLoading && courses.length === 0

  const tableLoading = query.isFetching && !initialLoading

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
        href: `/${locale}/admin/instructor/courses/${row.id}/edit`
      },
      {
        label: "view-map",
        icon: <ExternalLink className="h-4 w-4" />,
        href: `/${locale}/admin/instructor/courses/${row.id}/map`
      },
      {
        label: "preview",
        icon: <Eye className="h-4 w-4" />,
        href: `/${locale}/admin/instructor/courses/${row.id}/preview`
      },
      {
        label: "delete",
        icon: <Trash2 className="h-4 w-4" />,
        destructive: true,
        separatorBefore: true,
        onSelect: () => console.log("Delete", row.id)
      }
    ],
    [locale]
  )

  return (
    <>
      <AdminPageHeader title="courses" actions={<CoursesHeaderActions />} />

      <div className="relative">
        <ResponsiveDataTable<CourseRow>
          data={courses}
          columns={columns}
          loading={tableLoading}
          getRowId={(r) => r.id}
          direction={dir}
          actionsHeader=""
          actionsTriggerAriaLabel="Open course actions"
          rowActions={rowActions}
          showRowNumbers={false}
          toolbar={
            <>
              <div className="relative w-[320px]">
                <Search
                  className={cn(
                    "absolute top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground",
                    locale === "ar" ? "right-3" : "left-3"
                  )}
                />
                <Input
                  className={cn("h-10", locale === "ar" ? "pr-9" : "pl-9")}
                  placeholder="Search"
                />
              </div>

              <Button variant="outline" className="h-10 gap-2">
                <SlidersHorizontal className="h-4 w-4" />
                Filter
              </Button>

              <Button variant="outline" className="h-10 gap-2">
                <ArrowUpDown className="h-4 w-4" />
                Sort by
              </Button>
            </>
          }
          headTitle=""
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

        {initialLoading && (
          <div className="absolute inset-0 z-10 grid place-items-center rounded-md bg-white/70 backdrop-blur-sm">
            <Spinner />
          </div>
        )}

        {query.isError && !initialLoading && (
          <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            Failed to load courses. Please try again.
          </div>
        )}
      </div>
    </>
  )
}
