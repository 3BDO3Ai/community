"use client"

import React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"

import type MetaInterface from "@/types/MetaInterface"
import { Typography } from "./typography"

export interface TableColumn {
  key: string
  label: string
  sortable?: boolean
  render?: (row: any) => React.ReactNode
}

interface DataTableProps {
  data: any[]
  isRefetching: boolean
  columns: TableColumn[]
  meta: MetaInterface
  AddBtn?: React.ReactNode
  onChange: (params: {
    page?: number
    search?: string
    sortBy?: string
    sortDir?: "asc" | "desc"
  }) => void
}

export const DataTable: React.FC<DataTableProps> = ({
  data,
  isRefetching,
  columns,
  meta,
  onChange,
  AddBtn
}) => {
  const {
    current_page = 1,
    last_page = 1,
    from = 0,
    to = 0,
    total = 0
  } = meta || {}

  const [currentPage, setCurrentPage] = React.useState(current_page)
  const [searchValue, setSearchValue] = React.useState("")

  React.useEffect(() => {
    setCurrentPage(current_page)
  }, [current_page])

  /* ========================
     SEARCH (DEBOUNCED)
  ======================== */
  React.useEffect(() => {
    const timeout = setTimeout(() => {
      onChange({ search: searchValue, page: currentPage })
    }, 400)

    return () => clearTimeout(timeout)
  }, [searchValue])

  /* ========================
     PAGINATION
  ======================== */
  const getPageNumbers = () => {
    const maxButtons = 5
    let start = Math.max(currentPage - Math.floor(maxButtons / 2), 1)
    const end = Math.min(start + maxButtons - 1, last_page)

    if (end - start + 1 < maxButtons) {
      start = Math.max(end - maxButtons + 1, 1)
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    onChange({ page })
  }

  return (
    <div className="space-y-4">
      {/* ========================
         SEARCH BAR
      ======================== */}
      <div className="flex justify-between items-center">
        <input
          type="text"
          placeholder="Search..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="w-full max-w-sm px-3 py-2 border border-gray-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-primary"
        />
        {AddBtn ? AddBtn : null}
      </div>

      {/* ========================
         TABLE
      ======================== */}
      <div className="relative rounded-md border border-gray-100 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col.key} className="text-center">
                  <button
                    type="button"
                    className={`flex items-center gap-1 w-full justify-center ${
                      col.sortable ? "cursor-pointer" : ""
                    }`}
                    onClick={() =>
                      col.sortable && onChange({ sortBy: col.key })
                    }
                  >
                    <Typography variant="p">{col.label}</Typography>
                    {col.sortable && <span className="text-xs">⇅</span>}
                  </button>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          {/* BODY */}
          <TableBody className="relative">
            {data.length > 0
              ? data.map((row, i) => (
                  <TableRow key={i}>
                    {columns.map((col) => (
                      <TableCell key={col.key} className="text-center">
                        {col.render ? col.render(row) : row[col.key]}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : !isRefetching && (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="text-center">
                      <Typography variant="p">No results.</Typography>
                    </TableCell>
                  </TableRow>
                )}

            {/* ✅ BODY OVERLAY LOADER */}
            {isRefetching && (
              <TableRow className="absolute inset-0 z-10">
                <TableCell
                  colSpan={columns.length}
                  className="bg-white/70 text-center align-middle"
                >
                  <div className="py-10">
                    <Typography variant="p">Loading...</Typography>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* ========================
         PAGINATION
      ======================== */}
      <div className="flex justify-between items-start flex-col lg:flex-row gap-4">
        <Typography variant="p" className="text-[#B5B7C0]">
          Showing data {from} to {to} of {total} entries
        </Typography>

        <div className="flex gap-2">
          <Button
            size="icon"
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            <ChevronLeft size={18} />
          </Button>

          {getPageNumbers().map((page) => (
            <Button
              key={page}
              size="icon"
              variant={page === currentPage ? "default" : "outline"}
              onClick={() => handlePageChange(page)}
            >
              {page}
            </Button>
          ))}

          <Button
            size="icon"
            disabled={currentPage === last_page}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            <ChevronRight size={18} />
          </Button>
        </div>
      </div>
    </div>
  )
}
