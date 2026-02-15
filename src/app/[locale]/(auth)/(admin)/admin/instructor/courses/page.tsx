"use client"

import { useState, useMemo, useCallback } from "react"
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
  ArrowUpDown,
  BarChart3,
  X
} from "lucide-react"
import CoursesHeaderActions from "@/components/admin/shared/courses-header-actions"
import { AdminPageHeader } from "@/components/admin/shared/admin-page-header"
import Spinner from "@/components/ui/Spinner-1"
import { useLocale, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { PopConfirm } from "@/components/ui/popconfirm"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"

type CourseRow = {
  id: number
  title: string
  status: string
  category: string
  price: string | number
  url: string
  image?: string
  students_count?: number
  total_sales?: number
  average_rating?: number
}

type SortField = "title" | "students_count" | "total_sales" | "average_rating" | "created_at"
type SortDirection = "asc" | "desc"

export default function Page() {
  const locale = useLocale()
  const dir = locale === "ar" ? "rtl" : "ltr"
  const t = useTranslations("adminInstructorShell.table")
  const tPage = useTranslations("adminInstructorShell.courses-page")
  const tCommon = useTranslations("common")

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined)
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>(undefined)
  const [sortField, setSortField] = useState<SortField>("created_at")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")

  const [filters, setFilters] = useState<DataTableFilterValues>({
    q: "",
    status: undefined,
    category: undefined
  })

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [courseToDelete, setCourseToDelete] = useState<CourseRow | null>(null)

  const query = useInstructorCourses({
    page,
    pageSize
  })

  const deleteMutation = useDeleteInstructorCourse()

  const rawCourses: CourseRow[] = useMemo(
    () => query.data?.data?.courses ?? [],
    [query.data?.data?.courses]
  )
  const total = query.data?.data?.pagination?.total ?? 0

  // Get unique categories and statuses for filter dropdowns
  const uniqueCategories = useMemo(() => {
    const cats = new Set(rawCourses.map((c) => c.category).filter(Boolean))
    return Array.from(cats)
  }, [rawCourses])

  const uniqueStatuses = useMemo(() => {
    const statuses = new Set(rawCourses.map((c) => c.status).filter(Boolean))
    return Array.from(statuses)
  }, [rawCourses])

  // Apply client-side search, filter, and sort
  const courses = useMemo(() => {
    let filtered = [...rawCourses]

    // Search by title
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      filtered = filtered.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.category?.toLowerCase().includes(q)
      )
    }

    // Filter by status
    if (statusFilter) {
      filtered = filtered.filter(
        (c) => c.status.toLowerCase() === statusFilter.toLowerCase()
      )
    }

    // Filter by category
    if (categoryFilter) {
      filtered = filtered.filter(
        (c) => c.category?.toLowerCase() === categoryFilter.toLowerCase()
      )
    }

    // Sort
    filtered.sort((a, b) => {
      let aVal: any, bVal: any
      switch (sortField) {
        case "title":
          aVal = a.title.toLowerCase()
          bVal = b.title.toLowerCase()
          break
        case "students_count":
          aVal = a.students_count ?? 0
          bVal = b.students_count ?? 0
          break
        case "total_sales":
          aVal = a.total_sales ?? 0
          bVal = b.total_sales ?? 0
          break
        case "average_rating":
          aVal = a.average_rating ?? 0
          bVal = b.average_rating ?? 0
          break
        default:
          aVal = 0
          bVal = 0
      }
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1
      return 0
    })

    return filtered
  }, [rawCourses, searchQuery, statusFilter, categoryFilter, sortField, sortDirection])

  const hasActiveFilters = !!(searchQuery || statusFilter || categoryFilter)

  const clearAllFilters = () => {
    setSearchQuery("")
    setStatusFilter(undefined)
    setCategoryFilter(undefined)
    setSortField("created_at")
    setSortDirection("desc")
  }

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"))
    } else {
      setSortField(field)
      setSortDirection("desc")
    }
  }

  const initialLoading = query.isLoading && courses.length === 0

  const tableLoading = query.isFetching && !initialLoading

  const columns: DataTableColumn<CourseRow>[] = useMemo(
    () => [
      {
        id: "number",
        header: tCommon("number"),
        headerClassName: "w-20",
        cellClassName: "w-20 text-muted-foreground",
        hideOnMobile: true,
        cell: (_row, index) => (page - 1) * pageSize + (index + 1)
      },
      {
        id: "course",
        header: tCommon("course"),
        headerClassName: "min-w-[200px] sm:min-w-[300px]",
        cell: (row) => (
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0 overflow-hidden rounded-md">
              {row.image ? (
                <Image
                  src={row.image}
                  alt={row.title}
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-muted text-xs text-muted-foreground">
                  {tCommon("nA")}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium truncate">{row.title}</p>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">{row.category}</p>
            </div>
          </div>
        )
      },
      {
        id: "students",
        header: tCommon("students"),
        headerClassName: "w-24 sm:w-32",
        cellClassName: "w-24 sm:w-32",
        hideOnMobile: true,
        accessor: "students_count",
        cell: (row) => row.students_count?.toLocaleString() || "0"
      },
      {
        id: "sales",
        header: tCommon("sales"),
        headerClassName: "w-24 sm:w-32",
        cellClassName: "w-24 sm:w-32",
        hideOnMobile: true,
        accessor: "total_sales",
        cell: (row) => row.total_sales?.toLocaleString() || "0"
      },
      {
        id: "rating",
        header: tCommon("rating"),
        headerClassName: "w-24 sm:w-32",
        cellClassName: "w-24 sm:w-32",
        hideOnMobile: true,
        accessor: "average_rating",
        cell: (row) =>
          row.average_rating ? `⭐ ${row.average_rating.toFixed(1)}` : tCommon("nA")
      },
      {
        id: "status",
        header: tCommon("status"),
        headerClassName: "w-28 sm:w-32",
        cellClassName: "w-28 sm:w-32",
        cell: (row) => {
          const statusColors: Record<string, string> = {
            active: "bg-green-100 text-green-800 border-green-200",
            draft: "bg-gray-100 text-gray-800 border-gray-200",
            pending: "bg-yellow-100 text-yellow-800 border-yellow-200"
          }
          return (
            <Badge
              variant="outline"
              className={cn(
                "capitalize text-xs sm:text-sm",
                statusColors[row.status.toLowerCase()] || ""
              )}
            >
              {row.status}
            </Badge>
          )
        }
      },
      {
        id: "price",
        header: tCommon("price"),
        headerClassName: "w-24 sm:w-32",
        cellClassName: "w-24 sm:w-32 font-semibold",
        cell: (row) =>
          typeof row.price === "number"
            ? `$${row.price.toFixed(2)}`
            : row.price
      }
    ],
    [page, pageSize, tCommon]
  )

  const handleDeleteClick = useCallback((course: CourseRow) => {
    setCourseToDelete(course)
    setDeleteConfirmOpen(true)
  }, [])

  const handleDeleteConfirm = useCallback(() => {
    if (courseToDelete) {
      deleteMutation.mutate(courseToDelete.id, {
        onSettled: () => {
          setDeleteConfirmOpen(false)
          setCourseToDelete(null)
        }
      })
    }
  }, [courseToDelete, deleteMutation])

  const rowActions = useCallback(
    (row: CourseRow): RowAction<CourseRow>[] => [
      {
        label: "view-statistics",
        icon: <BarChart3 className="h-4 w-4" />,
        href: `/${locale}/admin/instructor/courses/${row.id}/statistics`
      },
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
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full">
              {/* Search */}
              <div className="relative flex-1 min-w-0">
                <Search
                  className={cn(
                    "absolute top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground",
                    locale === "ar" ? "right-3" : "left-3"
                  )}
                />
                <Input
                  className={cn("h-10 w-full", locale === "ar" ? "pr-9" : "pl-9")}
                  placeholder={tPage("search")}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setPage(1)
                  }}
                />
                {searchQuery && (
                  <button
                    className={cn(
                      "absolute top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground",
                      locale === "ar" ? "left-3" : "right-3"
                    )}
                    onClick={() => {
                      setSearchQuery("")
                      setPage(1)
                    }}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Status Filter */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className={cn("h-10 gap-2 whitespace-nowrap", statusFilter && "border-[#FF7F24] text-[#FF7F24]")}>
                    <SlidersHorizontal className="h-4 w-4 flex-shrink-0" />
                    <span className="hidden sm:inline">
                      {statusFilter ? `${tCommon("status")}: ${statusFilter}` : tPage("filter")}
                    </span>
                    <span className="sm:hidden">{tPage("filter")}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="bg-white">
                  <DropdownMenuItem
                    onClick={() => {
                      setStatusFilter(undefined)
                      setPage(1)
                    }}
                  >
                    {tCommon("allStatus")}
                  </DropdownMenuItem>
                  {uniqueStatuses.map((status) => (
                    <DropdownMenuItem
                      key={status}
                      onClick={() => {
                        setStatusFilter(status)
                        setPage(1)
                      }}
                      className={cn(
                        statusFilter === status && "bg-[#FF7F24]/10 text-[#FF7F24]"
                      )}
                    >
                      <span className="capitalize">{status}</span>
                    </DropdownMenuItem>
                  ))}
                  {uniqueCategories.length > 0 && (
                    <>
                      <div className="my-1 h-px bg-gray-200" />
                      <DropdownMenuItem
                        onClick={() => {
                          setCategoryFilter(undefined)
                          setPage(1)
                        }}
                      >
                        {tPage("all-categories")}
                      </DropdownMenuItem>
                      {uniqueCategories.map((cat) => (
                        <DropdownMenuItem
                          key={cat}
                          onClick={() => {
                            setCategoryFilter(cat)
                            setPage(1)
                          }}
                          className={cn(
                            categoryFilter === cat && "bg-[#FF7F24]/10 text-[#FF7F24]"
                          )}
                        >
                          {cat}
                        </DropdownMenuItem>
                      ))}
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Sort */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="h-10 gap-2 whitespace-nowrap">
                    <ArrowUpDown className="h-4 w-4 flex-shrink-0" />
                    <span className="hidden sm:inline">{tPage("sort-by")}</span>
                    <span className="sm:hidden">{tPage("sort-by")}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="bg-white">
                  {[
                    { field: "title" as SortField, label: tPage("course-name") },
                    { field: "students_count" as SortField, label: tCommon("students") },
                    { field: "total_sales" as SortField, label: tCommon("sales") },
                    { field: "average_rating" as SortField, label: tCommon("rating") }
                  ].map((item) => (
                    <DropdownMenuItem
                      key={item.field}
                      onClick={() => handleSort(item.field)}
                      className={cn(
                        sortField === item.field && "bg-[#FF7F24]/10 text-[#FF7F24]"
                      )}
                    >
                      {item.label}
                      {sortField === item.field && (
                        <span className="ml-auto text-xs">
                          {sortDirection === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Clear Filters */}
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  className="h-10 gap-1 text-sm text-muted-foreground hover:text-foreground"
                  onClick={clearAllFilters}
                >
                  <X className="h-3 w-3" />
                  {tPage("clear-filters")}
                </Button>
              )}
            </div>
          }
          headTitle=""
          filterValues={filters}
          onFilterValuesChange={(next) => {
            setFilters(next)
            setPage(1)
          }}
          showClearFilters
          clearFiltersLabel={tPage("clear")}
          pagination={{
            page,
            pageSize,
            total: hasActiveFilters ? courses.length : total,
            onPageChange: setPage,
            onPageSizeChange: (n) => {
              setPage(1)
              setPageSize(n)
            },
            manual: !hasActiveFilters
          }}
        />

        {initialLoading && (
          <div className="absolute inset-0 z-10 grid place-items-center rounded-md bg-white/70 backdrop-blur-sm">
            <Spinner />
          </div>
        )}

        {query.isError && !initialLoading && (
          <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {tPage("load-error")}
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
