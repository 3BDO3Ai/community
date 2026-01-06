"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { MoreHorizontal, X } from "lucide-react"
import { useTranslations } from "next-intl"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import Link from "next/link"

export type DataTableColumn<T> = {
  id: string
  header: React.ReactNode
  accessor?: keyof T
  hideOnMobile?: boolean
  headerClassName?: string
  cellClassName?: string
  mobileLabel?: string
  cell?: (row: T, index: number) => React.ReactNode
}

export type DataTablePagination = {
  /** 1-based page index */
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (pageSize: number) => void
  pageSizeOptions?: number[]
  /**
   * If true => server-side pagination (data is already paged)
   * If false/undefined => client-side pagination (component slices data)
   */
  manual?: boolean
}

export type RowAction<T> = {
  label: React.ReactNode
  onSelect?: (row: T) => void
  href?: string
  target?: string
  icon?: React.ReactNode
  disabled?: boolean
  destructive?: boolean
  separatorBefore?: boolean
  hidden?: boolean
}

/** ✅ Filters */
export type DataTableFilterKind =
  | "text"
  | "number"
  | "select"
  | "date"
  | "dateRange"
  | "toggle"
  | "custom"

export type DataTableFilterValues = Record<string, any>

export type DataTableFilterOption = {
  label: React.ReactNode
  value: string
}

export type DataTableFilter = {
  id: string
  type: DataTableFilterKind

  label?: React.ReactNode
  placeholder?: React.ReactNode

  // select
  options?: DataTableFilterOption[]

  // number
  min?: number
  max?: number
  step?: number

  // dateRange
  fromPlaceholder?: React.ReactNode
  toPlaceholder?: React.ReactNode

  // visibility/layout
  hideOnMobile?: boolean
  className?: string

  // custom render
  render?: (ctx: {
    value: any
    values: DataTableFilterValues
    setValue: (next: any) => void
    clear: () => void
  }) => React.ReactNode
}

export type ResponsiveDataTableProps<T> = {
  data: T[]
  columns: DataTableColumn<T>[]

  /** ✅ Auto "No." column */
  showRowNumbers?: boolean
  rowNumberHeader?: React.ReactNode
  rowNumberId?: string
  rowNumberHideOnMobile?: boolean
  rowNumberHeaderClassName?: string
  rowNumberCellClassName?: string
  rowNumberMobileLabel?: string

  /** Dropdown actions */
  rowActions?: RowAction<T>[] | ((row: T) => RowAction<T>[])
  actionsHeader?: React.ReactNode
  actionsMenuLabel?: React.ReactNode
  actionsTriggerAriaLabel?: string

  getRowId?: (row: T, index: number) => React.Key

  loading?: boolean
  skeletonRows?: number

  emptyTitle?: string
  emptyDescription?: string

  className?: string
  tableClassName?: string

  pagination?: DataTablePagination
  direction?: "ltr" | "rtl"

  // Filters
  filters?: DataTableFilter[]
  filterValues?: DataTableFilterValues
  onFilterValuesChange?: (values: DataTableFilterValues) => void
  showClearFilters?: boolean
  clearFiltersLabel?: React.ReactNode
  resetPageOnFilterChange?: boolean
}

function defaultFormat(value: unknown): React.ReactNode {
  if (value === null || value === undefined) return "—"
  if (typeof value === "boolean") return value ? "Yes" : "No"
  if (typeof value === "number") return new Intl.NumberFormat().format(value)
  if (value instanceof Date) return value.toLocaleString()
  if (typeof value === "string") return value.length ? value : "—"
  return String(value)
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function getPageCount(total: number, pageSize: number) {
  if (!pageSize) return 1
  return Math.max(1, Math.ceil(total / pageSize))
}

function getPaginationRange(current: number, totalPages: number) {
  const range: (number | "...")[] = []

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) range.push(i)
    return range
  }

  const left = Math.max(2, current - 1)
  const right = Math.min(totalPages - 1, current + 1)

  range.push(1)

  if (left > 2) range.push("...")
  for (let i = left; i <= right; i++) range.push(i)
  if (right < totalPages - 1) range.push("...")

  range.push(totalPages)
  return range
}

function ActionsDropdown<T>({
  row,
  actions,
  align,
  menuLabel,
  ariaLabel = "Open actions"
}: {
  row: T
  actions: RowAction<T>[]
  align: "start" | "end"
  menuLabel?: React.ReactNode
  ariaLabel?: string
}) {
  const visible = actions.filter((a) => !a.hidden)
  if (visible.length === 0) return null
  const tTable = useTranslations("adminInstructorShell.table")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align={align} sideOffset={6} className="z-50">
        {menuLabel ? (
          <>
            <DropdownMenuLabel>{menuLabel}</DropdownMenuLabel>
            <DropdownMenuSeparator />
          </>
        ) : null}

        {visible.map((a, idx) => {
          const inner = (
            <>
              {a.icon ? (
                <span className="mr-2 inline-flex items-center">{a.icon}</span>
              ) : null}
              <span>{tTable(a.label)}</span>
            </>
          )
          console.log({ a })

          const item = a.href ? (
            <DropdownMenuItem
              key={`act-${idx}`}
              disabled={a.disabled}
              className={cn(
                a.destructive
                  ? "text-[#DC3545] data-highlighted:bg-[#FCEBEC] data-highlighted:text-[#DC3545]"
                  : "text-[#6C757D] data-highlighted:bg-primary data-highlighted:text-white"
              )}
              asChild
            >
              <Link
                href={a.href}
                onClick={(e) => {
                  if (a.disabled) e.preventDefault()
                }}
              >
                {inner}
              </Link>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              key={`act-${idx}`}
              disabled={a.disabled}
              className={cn(
                a.destructive
                  ? "text-[#DC3545] data-highlighted:bg-[#FCEBEC] data-highlighted:text-[#DC3545]"
                  : "text-[#6C757D] data-highlighted:bg-primary data-highlighted:text-white"
              )}
              onSelect={(e) => {
                e.preventDefault()
                a.onSelect?.(row)
              }}
            >
              {inner}
            </DropdownMenuItem>
          )

          return a.separatorBefore ? (
            <React.Fragment key={`sep-${idx}`}>
              <DropdownMenuSeparator color="red" />
              {item}
            </React.Fragment>
          ) : (
            item
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function ResponsiveDataTable<T>({
  data,
  columns,

  showRowNumbers = false,
  rowNumberHeader = "No.",
  rowNumberId = "no",
  rowNumberHideOnMobile = false,
  rowNumberHeaderClassName,
  rowNumberCellClassName,
  rowNumberMobileLabel = "No.",

  rowActions,
  actionsHeader = "Actions",
  actionsMenuLabel,
  actionsTriggerAriaLabel = "Open actions",
  getRowId,
  loading = false,
  skeletonRows = 6,
  emptyTitle = "no-results",
  emptyDescription = "there-is-no-data-to-display",
  className,
  tableClassName,
  pagination,
  direction = "ltr",

  filters: filtersConfig,
  filterValues,
  onFilterValuesChange,
  showClearFilters = true,
  clearFiltersLabel = "clear-filters",
  resetPageOnFilterChange = true
}: ResponsiveDataTableProps<T>) {
  const isRtl = direction === "rtl"
  const tCommon = useTranslations("common")

  const cellAlignClass = isRtl ? "text-right" : "text-left"
  const actionsAlignClass = isRtl ? "text-left" : "text-right"
  const menuAlign: "start" | "end" = isRtl ? "start" : "end"

  const trNode = React.useCallback(
    (v: React.ReactNode) => (typeof v === "string" ? tCommon(v) : v),
    [tCommon]
  )
  const trText = React.useCallback(
    (v?: React.ReactNode) => (typeof v === "string" ? tCommon(v) : undefined),
    [tCommon]
  )

  const rows = data ?? []
  const hasActions = !!rowActions

  const getActionsForRow = React.useCallback(
    (row: T) =>
      typeof rowActions === "function" ? rowActions(row) : (rowActions ?? []),
    [rowActions]
  )

  const renderCell = React.useCallback(
    (col: DataTableColumn<T>, row: T, index: number) => {
      if (col.cell) return col.cell(row, index)
      if (col.accessor) return defaultFormat((row as any)[col.accessor])
      return "—"
    },
    []
  )

  /** Pagination calculations */
  const manual = pagination?.manual ?? false
  const total = pagination ? pagination.total : rows.length
  const pageSize = pagination ? pagination.pageSize : rows.length || 10
  const totalPages = pagination ? getPageCount(total, pageSize) : 1
  const page = pagination ? clamp(pagination.page, 1, totalPages) : 1

  const pagedRows = React.useMemo(() => {
    if (!pagination) return rows
    if (manual) return rows
    const start = (page - 1) * pageSize
    return rows.slice(start, start + pageSize)
  }, [pagination, manual, rows, page, pageSize])

  const rowNumberBase = pagination ? (page - 1) * pageSize : 0

  const finalColumns = React.useMemo(() => {
    if (!showRowNumbers) return columns
    if (columns.some((c) => c.id === rowNumberId)) return columns

    const noCol: DataTableColumn<T> = {
      id: rowNumberId,
      header: rowNumberHeader,
      mobileLabel: rowNumberMobileLabel,
      hideOnMobile: rowNumberHideOnMobile,
      headerClassName: cn("w-16", rowNumberHeaderClassName),
      cellClassName: cn("w-16 text-muted-foreground", rowNumberCellClassName),
      cell: (_row, index) => rowNumberBase + index + 1
    }

    return [noCol, ...columns]
  }, [
    showRowNumbers,
    columns,
    rowNumberId,
    rowNumberHeader,
    rowNumberMobileLabel,
    rowNumberHideOnMobile,
    rowNumberHeaderClassName,
    rowNumberCellClassName,
    rowNumberBase
  ])

  /** Filters (controlled/uncontrolled) */
  const filters = React.useMemo(() => filtersConfig ?? [], [filtersConfig])

  const [internalFilterValues, setInternalFilterValues] =
    React.useState<DataTableFilterValues>({})

  const effectiveFilterValues = filterValues ?? internalFilterValues

  const setFiltersValue = React.useCallback(
    (next: DataTableFilterValues) => {
      if (!filterValues) setInternalFilterValues(next)
      onFilterValuesChange?.(next)
    },
    [filterValues, onFilterValuesChange]
  )

  const setFilterValue = React.useCallback(
    (id: string, value: any) => {
      const next = { ...effectiveFilterValues, [id]: value }
      // remove undefined keys to keep payload clean
      if (value === undefined) delete next[id]

      setFiltersValue(next)

      if (pagination && resetPageOnFilterChange && pagination.page !== 1) {
        pagination.onPageChange(1)
      }
    },
    [
      effectiveFilterValues,
      setFiltersValue,
      pagination,
      resetPageOnFilterChange
    ]
  )

  const clearFilters = React.useCallback(() => {
    setFiltersValue({})
    if (pagination && resetPageOnFilterChange && pagination.page !== 1) {
      pagination.onPageChange(1)
    }
  }, [setFiltersValue, pagination, resetPageOnFilterChange])

  const hasAnyFilterValue = React.useMemo(() => {
    const vals = effectiveFilterValues ?? {}
    return Object.keys(vals).some((k) => {
      const v = vals[k]
      if (v === undefined || v === null) return false
      if (typeof v === "string") return v.trim().length > 0
      if (typeof v === "object") return Object.keys(v).length > 0
      return true
    })
  }, [effectiveFilterValues])

  const renderFilterControl = React.useCallback(
    (f: DataTableFilter) => {
      const value = effectiveFilterValues[f.id]
      const clearOne = () => setFilterValue(f.id, undefined)

      if (f.type === "custom") {
        return f.render?.({
          value,
          values: effectiveFilterValues,
          setValue: (v) => setFilterValue(f.id, v),
          clear: clearOne
        })
      }

      if (f.type === "text") {
        return (
          <Input
            value={value ?? ""}
            placeholder={trText(f.placeholder)}
            onChange={(e) => setFilterValue(f.id, e.target.value)}
            className="h-9"
          />
        )
      }

      if (f.type === "number") {
        return (
          <Input
            type="number"
            value={value ?? ""}
            min={f.min}
            max={f.max}
            step={f.step}
            placeholder={trText(f.placeholder)}
            onChange={(e) =>
              setFilterValue(
                f.id,
                e.target.value === "" ? undefined : Number(e.target.value)
              )
            }
            className="h-9"
          />
        )
      }

      if (f.type === "toggle") {
        return (
          <div
            className={cn(
              "flex items-center gap-2",
              isRtl && "flex-row-reverse"
            )}
          >
            <Checkbox
              checked={!!value}
              onCheckedChange={(checked) => setFilterValue(f.id, !!checked)}
            />
            {f.placeholder ? (
              <span className="text-sm text-muted-foreground">
                {trNode(f.placeholder)}
              </span>
            ) : null}
          </div>
        )
      }

      if (f.type === "select") {
        return (
          <Select
            value={
              value === undefined || value === null ? undefined : String(value)
            }
            onValueChange={(v) => setFilterValue(f.id, v)}
          >
            <SelectTrigger className="h-9 min-w-[180px]">
              <SelectValue
                placeholder={trText(f.placeholder) ?? tCommon("select")}
              />
            </SelectTrigger>
            <SelectContent align={menuAlign}>
              {(f.options ?? []).map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {trNode(opt.label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      }

      if (f.type === "date") {
        // store ISO date "YYYY-MM-DD"
        return (
          <Input
            type="date"
            value={value ?? ""}
            onChange={(e) => setFilterValue(f.id, e.target.value || undefined)}
            className="h-9"
          />
        )
      }

      if (f.type === "dateRange") {
        const from = value?.from ?? ""
        const to = value?.to ?? ""

        return (
          <div
            className={cn(
              "flex items-center gap-2",
              isRtl && "flex-row-reverse"
            )}
          >
            <Input
              type="date"
              value={from}
              placeholder={trText(f.fromPlaceholder)}
              onChange={(e) =>
                setFilterValue(f.id, {
                  from: e.target.value || undefined,
                  to: to || undefined
                })
              }
              className="h-9"
            />
            <span className="text-muted-foreground">—</span>
            <Input
              type="date"
              value={to}
              placeholder={trText(f.toPlaceholder)}
              onChange={(e) =>
                setFilterValue(f.id, {
                  from: from || undefined,
                  to: e.target.value || undefined
                })
              }
              className="h-9"
            />
          </div>
        )
      }

      return null
    },
    [
      effectiveFilterValues,
      isRtl,
      menuAlign,
      setFilterValue,
      tCommon,
      trNode,
      trText
    ]
  )

  /** Empty / indices */
  const isEmpty = !loading && pagedRows.length === 0

  const startIndex = pagination
    ? total === 0
      ? 0
      : (page - 1) * pageSize + 1
    : rows.length
      ? 1
      : 0

  const endIndex = pagination
    ? total === 0
      ? 0
      : manual
        ? Math.min((page - 1) * pageSize + pagedRows.length, total)
        : Math.min(page * pageSize, total)
    : rows.length

  const canPrev = pagination ? page > 1 : false
  const canNext = pagination ? page < totalPages : false

  return (
    <div className="p-4 bg-white rounded-lg shadow-md shadow-gray-200 overflow-x-hidden">
      <div className={cn("w-full space-y-3", className)} dir={direction}>
        {/* ✅ Filters */}
        {filters.length ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
            {filters.map((f) => (
              <div
                key={f.id}
                className={cn(
                  "flex flex-col gap-1",
                  f.hideOnMobile && "hidden sm:flex",
                  f.className
                )}
              >
                {f.label ? (
                  <span
                    className={cn(
                      "text-xs text-muted-foreground",
                      cellAlignClass
                    )}
                  >
                    {trNode(f.label)}
                  </span>
                ) : null}

                {renderFilterControl(f)}
              </div>
            ))}

            {showClearFilters ? (
              <div
                className={cn(
                  "flex items-end",
                  isRtl ? "sm:mr-auto" : "sm:ml-auto"
                )}
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  disabled={loading || !hasAnyFilterValue}
                  className="h-9"
                >
                  <X className={cn("h-4 w-4", isRtl ? "ml-2" : "mr-2")} />
                  {trNode(clearFiltersLabel)}
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Table */}
        <div className="w-full max-w-full overflow-x-auto rounded-xl">
          <Table className={cn("w-full min-w-max bg-white", tableClassName)}>
            <TableHeader className="bg-white">
              <TableRow>
                {finalColumns.map((col) => (
                  <TableHead
                    key={col.id}
                    className={cn(
                      col.hideOnMobile ? "hidden sm:table-cell" : "",
                      col.headerClassName,
                      cellAlignClass
                    )}
                  >
                    {trNode(col.header)}
                  </TableHead>
                ))}

                {hasActions && (
                  <TableHead className={actionsAlignClass}>
                    {trNode(actionsHeader)}
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>

            <TableBody className="bg-white border-none">
              {loading ? (
                Array.from({ length: skeletonRows }).map((_, i) => (
                  <TableRow key={`sk-${i}`}>
                    {finalColumns.map((col) => (
                      <TableCell
                        key={`${col.id}-${i}`}
                        className={cn(
                          col.hideOnMobile ? "hidden sm:table-cell" : "",
                          col.cellClassName,
                          cellAlignClass
                        )}
                      >
                        <Skeleton className="h-4 w-[70%]" />
                      </TableCell>
                    ))}
                    {hasActions && (
                      <TableCell className={actionsAlignClass}>
                        <Skeleton
                          className={cn(
                            "h-8 w-10",
                            !isRtl ? "ml-auto" : "mr-auto"
                          )}
                        />
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : isEmpty ? (
                <TableRow>
                  <TableCell
                    colSpan={finalColumns.length + (hasActions ? 1 : 0)}
                  >
                    <div className="py-10 text-center">
                      <div className="text-sm font-medium">
                        {tCommon(emptyTitle)}
                      </div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        {tCommon(emptyDescription)}
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                pagedRows.map((row, index) => {
                  const key = getRowId ? getRowId(row, index) : index
                  const actionsForRow = hasActions ? getActionsForRow(row) : []

                  return (
                    <TableRow key={key}>
                      {finalColumns.map((col) => (
                        <TableCell
                          key={`${col.id}-${String(key)}`}
                          className={cn(
                            col.hideOnMobile ? "hidden sm:table-cell" : "",
                            col.cellClassName,
                            cellAlignClass
                          )}
                        >
                          {renderCell(col, row, index)}
                        </TableCell>
                      ))}

                      {hasActions && (
                        <TableCell className={actionsAlignClass}>
                          <div
                            className={cn(
                              "inline-flex w-full",
                              !isRtl ? "justify-end" : "justify-start"
                            )}
                          >
                            <ActionsDropdown
                              row={row}
                              actions={actionsForRow}
                              align={menuAlign}
                              menuLabel={actionsMenuLabel}
                              ariaLabel={actionsTriggerAriaLabel}
                            />
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination controls */}
        {pagination && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mt-2">
            {/* Left: info */}
            <div className="text-sm text-muted-foreground">
              {tCommon("showing")}{" "}
              <span className="font-medium text-foreground">{startIndex}</span>–
              <span className="font-medium text-foreground">{endIndex}</span>{" "}
              {tCommon("of")}{" "}
              <span className="font-medium text-foreground">{total}</span>
            </div>

            {/* Right: controls */}
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
              {/* Pager (scrolls on tiny screens) */}
              <div className="w-full sm:w-auto overflow-x-auto">
                <div className="flex w-max sm:w-auto items-center justify-end gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!canPrev || loading}
                    onClick={() => pagination.onPageChange(page - 1)}
                    className="shrink-0"
                  >
                    {tCommon("prev")}
                  </Button>

                  {getPaginationRange(page, totalPages).map((p, idx) =>
                    p === "..." ? (
                      <div
                        key={`dots-${idx}`}
                        className="shrink-0 px-2 text-sm text-muted-foreground"
                      >
                        …
                      </div>
                    ) : (
                      <Button
                        key={p}
                        variant={p === page ? "default" : "outline"}
                        size="sm"
                        disabled={loading}
                        onClick={() => pagination.onPageChange(p)}
                        className={cn(
                          "shrink-0 min-w-9",
                          p === page && "bg-secondary"
                        )}
                      >
                        {p}
                      </Button>
                    )
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!canNext || loading}
                    onClick={() => pagination.onPageChange(page + 1)}
                    className="shrink-0"
                  >
                    {tCommon("next")}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
