"use client"

import React from "react"
import {
  ResponsiveDataTable,
  type DataTableColumn,
  type RowAction
} from "@/components/admin/shared/responsive-data-table"
import { useInstructorCourses } from "@/hooks/instructor/useInstructorCourses"
import { Pencil, Trash2, ExternalLink, ChevronDown, Plus } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import CoursesHeaderActions from "@/components/admin/shared/courses-header-actions"
import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"

type CourseRow = {
  id: number
  title: string
  status: string
  category: string
  price: string | number
  url: string
}

// const columns: DataTableColumn<CourseRow>[] = [
// 	{
// 		id: "no",
// 		header: "No.",
// 		headerClassName: "w-16",
// 		cellClassName: "w-16 text-muted-foreground",
// 		cell: (_row, index) => {
// 			// Works for BOTH manual (server) and client pagination,
// 			// because your component already computes current `page` & `pageSize`.
// 			return (page - 1) * pageSize + (index + 1)
// 		}
// 	},
// 	{ id: "title", header: "Title", accessor: "title" },
// 	{ id: "status", header: "Status", accessor: "status" },
// 	{
// 		id: "category",
// 		header: "Category",
// 		accessor: "category",
// 		hideOnMobile: true
// 	},
// 	{ id: "price", header: "Price", accessor: "price" }
// ]

export default function Page() {
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const columns: DataTableColumn<CourseRow>[] = [
    {
      id: "no",
      header: "No.",
      headerClassName: "w-16",
      cellClassName: "w-16 text-muted-foreground",
      cell: (_row, index) => {
        // Works for BOTH manual (server) and client pagination,
        // because your component already computes current `page` & `pageSize`.
        return (page - 1) * pageSize + (index + 1)
      }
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
  ]
  const query = useInstructorCourses({ page, pageSize })

  const courses: CourseRow[] = query.data?.data?.courses ?? []
  const total = query.data?.data?.summary?.total_courses ?? 0

  const tableLoading =
    query.isLoading || query.isFetching || (!query.data && !query.isError)

  const rowActions = React.useCallback(
    (row: CourseRow): RowAction<CourseRow>[] => [
      {
        label: "Edit",
        icon: <Pencil className="h-4 w-4" />,
        onSelect: () => console.log("Edit", row.id)
      },
      {
        label: "Open",
        icon: <ExternalLink className="h-4 w-4" />,
        onSelect: () => window.open(row.url, "_blank")
      },
      {
        label: "Delete",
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

      <ResponsiveDataTable
        data={courses}
        columns={columns}
        loading={tableLoading}
        getRowId={(r) => r.id}
        direction="ltr"
        actionsHeader="Actions"
        actionsMenuLabel="Course actions"
        actionsTriggerAriaLabel="Open course actions"
        rowActions={rowActions}
        pagination={{
          page,
          pageSize,
          total,
          onPageChange: setPage,
          onPageSizeChange: (n) => {
            setPage(1)
            setPageSize(n)
          },
          // pageSizeOptions: [10, 20, 50, 100],
          manual: false
        }}
      />
    </>
  )
}
