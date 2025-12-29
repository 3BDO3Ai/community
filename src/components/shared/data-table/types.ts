import { ColumnDef } from "@tanstack/react-table"

export interface ServerMeta {
  page: number
  perPage: number
  total: number
  pageCount: number
}

export interface ServerResponse<T> {
  data: T[]
  meta: ServerMeta
}

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  isLoading?: boolean
  meta?: ServerMeta

  onPageChange?: (page: number) => void
  onPerPageChange?: (perPage: number) => void
  onSortChange?: (sorting: any) => void
  onSearch?: (value: string) => void
}
