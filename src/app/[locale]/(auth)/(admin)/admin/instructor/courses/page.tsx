"use client"

import React from "react"
import { useRouter } from "next/navigation"
import {
  ResponsiveDataTable,
  type DataTableColumn,
  type RowAction,
  type DataTableFilterValues
} from "@/components/admin/shared/responsive-data-table"
import { useInstructorCourses } from "@/hooks/instructor/useInstructorCourses"
import { useDeleteInstructorCourse } from "@/hooks/instructor/useDeleteInstructorCourse"
import {
  Pencil,
  Trash2,
  ExternalLink,
  Search,
  SlidersHorizontal,
  ArrowUpDown
} from "lucide-react"
import CoursesHeaderActions from "@/components/admin/shared/courses-header-actions"
import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"
import Spinner from "@/components/ui/Spinner-1"
import { useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { PopConfirm } from "@/components/ui/popconfirm"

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
  const router = useRouter()
  const dir = locale === "ar" ? "rtl" : "ltr"
  const t = useTranslations("adminInstructorShell.table")
  const tPage = useTranslations("adminInstructorShell.courses-page")

  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)

  const [filters, setFilters] = React.useState<DataTableFilterValues>({
    q: "",
    status: undefined,
    category: undefined
  })

  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false)
  const [courseToDelete, setCourseToDelete] = React.useState<CourseRow | null>(
    null
  )

  const query = useInstructorCourses({
    page,
    pageSize
  })

  const deleteMutation = useDeleteInstructorCourse()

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
      {
        id: "title",
        header: "Title",
        cell: (row) => (
          <button
            type="button"
            className="text-left font-medium hover:underline cursor-pointer"
            onClick={(e) => {
              e.stopPropagation()
              router.push(`/${locale}/admin/instructor/courses/${row.id}/edit`)
            }}
          >
            {row.title}
          </button>
        )
      },
      { id: "status", header: "Status", accessor: "status" },
      {
        id: "category",
        header: "Category",
        accessor: "category",
        hideOnMobile: true
      },
      { id: "price", header: "Price", accessor: "price" }
    ],
    [page, pageSize, locale, router]
  )

  const handleDeleteClick = React.useCallback((course: CourseRow) => {
    setCourseToDelete(course)
    setDeleteConfirmOpen(true)
  }, [])

  const handleDeleteConfirm = React.useCallback(() => {
    if (courseToDelete) {
      deleteMutation.mutate(courseToDelete.id, {
        onSettled: () => {
          setDeleteConfirmOpen(false)
          setCourseToDelete(null)
        }
      })
    }
  }, [courseToDelete, deleteMutation])

  const rowActions = React.useCallback(
    (row: CourseRow): RowAction<CourseRow>[] => [
      {
        label: "edit",
        icon: <Pencil className="h-4 w-4" />,
        href: `/${locale}/admin/instructor/courses/${row.id}/edit`
      },
      {
        label: "view-course",
        icon: <ExternalLink className="h-4 w-4" />,
        href: `/${locale}/admin/instructor/courses/${row.id}/map`
      },
      {
        label: "delete",
        icon: <Trash2 className="h-4 w-4" />,
        destructive: true,
        separatorBefore: true,
        onSelect: () => handleDeleteClick(row)
      }
    ],
    [locale, handleDeleteClick]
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
                  placeholder={tPage("search")}
                />
              </div>

              {/* <Button variant="outline" className="h-10 gap-2">
                <SlidersHorizontal className="h-4 w-4" />
                {tPage("filter")}
              </Button> */}

              {/* <Button variant="outline" className="h-10 gap-2">
                <ArrowUpDown className="h-4 w-4" />
                {tPage("sort-by")}
              </Button> */}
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

      <PopConfirm
        className="bg-white"
        modal
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title={t("delete-course-title")}
        description={t("delete-course-description", {
          title: courseToDelete?.title ?? ""
        })}
        confirmText={t("delete")}
        cancelText={t("cancel")}
        loadingText={t("deleting")}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteConfirmOpen(false)}
        confirmLoading={deleteMutation.isPending}
      />
    </>
  )
}
