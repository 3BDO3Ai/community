"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { ChevronDown, ChevronUp, MoreHorizontal } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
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

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible"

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

export type ResponsiveDataTableProps<T> = {
  data: T[]
  columns: DataTableColumn<T>[]

  /** ✅ NEW: auto "No." column */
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
  cardsClassName?: string

  pagination?: DataTablePagination
  direction?: "ltr" | "rtl"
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

      <DropdownMenuContent align={align} sideOffset={6} className="z-9999">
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
              <span>{a.label}</span>
            </>
          )

          const item = a.href ? (
            <DropdownMenuItem
              key={`act-${idx}`}
              disabled={a.disabled}
              className={cn(a.destructive && "text-destructive")}
              asChild
            >
              <a
                href={a.href}
                target={a.target ?? "_self"}
                rel="noreferrer"
                onClick={(e) => {
                  if (a.disabled) e.preventDefault()
                }}
              >
                {inner}
              </a>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              key={`act-${idx}`}
              disabled={a.disabled}
              className={cn(a.destructive && "text-destructive")}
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
              <DropdownMenuSeparator />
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
  emptyTitle = "No results",
  emptyDescription = "There is no data to display.",
  className,
  tableClassName,
  cardsClassName,
  pagination,
  direction = "ltr"
}: ResponsiveDataTableProps<T>) {
  const isRtl = direction === "rtl"

  const cellAlignClass = isRtl ? "text-right" : "text-left"
  const actionsAlignClass = isRtl ? "text-left" : "text-right"
  const mobileActionsJustify = isRtl ? "justify-start" : "justify-end"
  const menuAlign: "start" | "end" = isRtl ? "start" : "end"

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

  // Pagination calculations
  const pageSizeOptions = pagination?.pageSizeOptions ?? [10, 20, 50, 100]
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

  const isEmpty = !loading && pagedRows.length === 0
  const [openRows, setOpenRows] = React.useState<
    Record<string | number, boolean>
  >({})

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
    <div className="p-4 bg-white rounded-lg shadow-md shadow-gray-200">
      <div className={cn("w-full space-y-3", className)} dir={direction}>
        {/* Desktop / Tablet Table */}
        <div className="hidden md:block">
          <div className="w-full overflow-x-auto rounded-xl">
            <Table className={cn("min-w-180 bg-white", tableClassName)}>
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
                      {col.header}
                    </TableHead>
                  ))}
                  {hasActions && (
                    <TableHead className={actionsAlignClass}>
                      {actionsHeader}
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
                        <div className="text-sm font-medium">{emptyTitle}</div>
                        <div className="mt-1 text-sm text-muted-foreground">
                          {emptyDescription}
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  pagedRows.map((row, index) => {
                    const key = getRowId ? getRowId(row, index) : index
                    const actionsForRow = hasActions
                      ? getActionsForRow(row)
                      : []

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
                            {/* ✅ pass index */}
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
        </div>

        {/* Mobile Cards */}
        <div className={cn("grid gap-3 md:hidden", cardsClassName)}>
          {loading ? (
            Array.from({ length: skeletonRows }).map((_, i) => (
              <Card
                key={`m-sk-${i}`}
                className="rounded-2xl border-border bg-card"
              >
                <CardContent className="p-4">
                  <div className="grid gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="grid gap-2 min-w-0 flex-1">
                        <Skeleton className="h-4 w-[65%]" />
                        <Skeleton className="h-3 w-[45%]" />
                      </div>
                      {hasActions && <Skeleton className="h-9 w-10" />}
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                      <Skeleton className="h-3 w-[80%]" />
                      <Skeleton className="h-3 w-[70%]" />
                      <Skeleton className="h-3 w-[75%]" />
                      <Skeleton className="h-3 w-[60%]" />
                    </div>

                    <Skeleton className="h-9 w-full" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : isEmpty ? (
            <Card className="rounded-2xl border-border bg-card">
              <CardContent className="p-6 text-center">
                <div className="text-sm font-semibold text-foreground">
                  {emptyTitle}
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {emptyDescription}
                </div>
              </CardContent>
            </Card>
          ) : (
            pagedRows.map((row, index) => {
              const key = getRowId ? getRowId(row, index) : index
              const actionsForRow = hasActions ? getActionsForRow(row) : []

              const mobileCols = finalColumns.filter((c) => !c.hideOnMobile)

              const titleCol = mobileCols[0]
              const summaryCols = mobileCols.slice(1, 3)

              // ✅ show only first N detail fields, rest go under "Show more"
              const DETAILS_VISIBLE = 6
              const detailCols = mobileCols.slice(3)
              const visibleDetailCols = detailCols.slice(0, DETAILS_VISIBLE)
              const hiddenDetailCols = detailCols.slice(DETAILS_VISIBLE)

              const isOpen = !!openRows?.[key]

              const titleLabel =
                titleCol?.mobileLabel ||
                (typeof titleCol?.header === "string"
                  ? titleCol?.header
                  : titleCol?.id)

              return (
                <Card
                  key={key}
                  className={cn(
                    "rounded-2xl border-border bg-card",
                    "transition-shadow hover:shadow-sm"
                  )}
                >
                  <CardContent className="p-4">
                    <Collapsible
                      open={isOpen}
                      onOpenChange={(open) =>
                        setOpenRows((prev) => ({
                          ...(prev || {}),
                          [key]: open
                        }))
                      }
                    >
                      {/* Header */}
                      <div className="flex items-start gap-3">
                        {/* Accent bar using your primary */}
                        <div className="mt-1 h-10 w-1 rounded-full bg-primary/90" />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-[11px] font-medium text-muted-foreground">
                                {titleLabel}
                              </div>

                              <div className="mt-0.5 min-w-0 truncate text-base font-semibold text-foreground">
                                {titleCol
                                  ? renderCell(titleCol, row, index)
                                  : null}
                              </div>

                              {summaryCols.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-2">
                                  {summaryCols.map((col) => {
                                    const label =
                                      col.mobileLabel ||
                                      (typeof col.header === "string"
                                        ? col.header
                                        : col.id)

                                    return (
                                      <div
                                        key={col.id}
                                        className={cn(
                                          "inline-flex items-center gap-1 rounded-full border border-border",
                                          "bg-muted px-2.5 py-1 text-[12px]"
                                        )}
                                      >
                                        <span className="text-muted-foreground">
                                          {label}:
                                        </span>
                                        <span className="max-w-[180px] truncate font-medium text-foreground">
                                          {renderCell(col, row, index)}
                                        </span>
                                      </div>
                                    )
                                  })}
                                </div>
                              )}
                            </div>

                            {hasActions && (
                              <div className="shrink-0">
                                <div className="rounded-xl border border-border bg-background">
                                  <ActionsDropdown
                                    row={row}
                                    actions={actionsForRow}
                                    align={menuAlign}
                                    menuLabel={actionsMenuLabel}
                                    ariaLabel={actionsTriggerAriaLabel}
                                  />
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Divider */}
                          <div className="my-4 h-px w-full bg-border" />

                          {/* Visible details */}
                          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                            {visibleDetailCols.map((col) => {
                              const label =
                                col.mobileLabel ||
                                (typeof col.header === "string"
                                  ? col.header
                                  : col.id)

                              return (
                                <div key={col.id} className="min-w-0">
                                  <div className="text-[11px] font-medium text-muted-foreground">
                                    {label}
                                  </div>
                                  <div
                                    className={cn(
                                      "mt-1 text-sm text-foreground",
                                      "min-w-0 break-words",
                                      col.cellClassName,
                                      cellAlignClass
                                    )}
                                  >
                                    {renderCell(col, row, index)}
                                  </div>
                                </div>
                              )
                            })}
                          </div>

                          {/* Hidden details (Show more) */}
                          {hiddenDetailCols.length > 0 && (
                            <>
                              <CollapsibleContent>
                                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                                  {hiddenDetailCols.map((col) => {
                                    const label =
                                      col.mobileLabel ||
                                      (typeof col.header === "string"
                                        ? col.header
                                        : col.id)

                                    return (
                                      <div key={col.id} className="min-w-0">
                                        <div className="text-[11px] font-medium text-muted-foreground">
                                          {label}
                                        </div>
                                        <div
                                          className={cn(
                                            "mt-1 text-sm text-foreground",
                                            "min-w-0 break-words",
                                            col.cellClassName,
                                            cellAlignClass
                                          )}
                                        >
                                          {renderCell(col, row, index)}
                                        </div>
                                      </div>
                                    )
                                  })}
                                </div>
                              </CollapsibleContent>

                              <CollapsibleTrigger asChild>
                                <button
                                  type="button"
                                  className={cn(
                                    "mt-4 w-full rounded-xl border border-border",
                                    "bg-background px-3 py-2",
                                    "text-sm font-semibold",
                                    "inline-flex items-center justify-center gap-2",
                                    "hover:bg-muted transition-colors",
                                    // uses your primary blue
                                    "text-primary"
                                  )}
                                >
                                  {isOpen ? "Show less" : "Show more"}
                                  {isOpen ? (
                                    <ChevronUp className="h-4 w-4 opacity-80" />
                                  ) : (
                                    <ChevronDown className="h-4 w-4 opacity-80" />
                                  )}
                                </button>
                              </CollapsibleTrigger>
                            </>
                          )}
                        </div>
                      </div>
                    </Collapsible>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>

        {/* Pagination controls */}
        {pagination && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-muted-foreground">
              Showing{" "}
              <span className="font-medium text-foreground">{startIndex}</span>–
              <span className="font-medium text-foreground">{endIndex}</span> of{" "}
              <span className="font-medium text-foreground">{total}</span>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              {/* Page size */}
              <div className="flex items-center gap-2">
                <div className="text-sm text-muted-foreground">Rows</div>
                <Select
                  value={String(pageSize)}
                  onValueChange={(v) =>
                    pagination.onPageSizeChange?.(Number(v))
                  }
                  disabled={!pagination.onPageSizeChange || loading}
                >
                  <SelectTrigger className="h-9 w-[92px]">
                    <SelectValue />
                  </SelectTrigger>

                  {/* ✅ keep this, otherwise the select won’t open */}
                  <SelectContent>
                    {pageSizeOptions.map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Pager */}
              <div className="flex items-center justify-end gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!canPrev || loading}
                  onClick={() => pagination.onPageChange(page - 1)}
                >
                  Prev
                </Button>

                {getPaginationRange(page, totalPages).map((p, idx) =>
                  p === "..." ? (
                    <div
                      key={`dots-${idx}`}
                      className="px-2 text-sm text-muted-foreground"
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
                      className="min-w-9 bg-secondary"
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
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
