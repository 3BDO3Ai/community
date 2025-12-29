"use client"
import { ChevronLeft, ChevronRight } from "lucide-react"
import React from "react"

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
import { TableColumn } from "@/app/[locale]/(dashboard)/(instructor)/instructor-dashboard/users/columns"

interface DataTableProps {
  data: any[]
  isRefetching: boolean
  columns: TableColumn[]
  meta: MetaInterface
  onChange: (params: {
    page?: number
    search?: string
    sortBy?: string
    sortDir?: "asc" | "desc"
  }) => void
}

export const DataTable: React.FC<DataTableProps> = ({
  isRefetching,
  data,
  columns,
  meta,
  onChange
}) => {
  const { last_page = 1, from = 0, to = 0, total = 0, current_page = 1 } = meta || {}

  const [currentPage, setCurrentPage] = React.useState(current_page)

  React.useEffect(() => {
    setCurrentPage(current_page)
  }, [current_page])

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
    <div className="space-y-4 relative">
      {/* Table container with fixed height */}
      <div className="overflow-y-auto h-fit rounded-md  relative">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col.key} className="cursor-pointer">
                  <button
                    type="button"
                    className="flex items-center gap-1"
                    onClick={() => col.sortable && onChange({ sortBy: col.key })}
                  >
                    <Typography variant="p">{col.label}</Typography>
                    {col.sortable && <span className="text-xs">⇅</span>}
                  </button>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length > 0
              ? data.map((row, i) => (
                  <TableRow key={i}>
                    {columns.map((col) => (
                      <TableCell key={col.key}>
                        {col.render ? col.render(row) : row[col.key]}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="text-center">
                    <Typography variant="p">No results.</Typography>
                  </TableCell>
                </TableRow>
              )}
          </TableBody>
        </Table>

        {/* Overlay loader */}
        {isRefetching && (
          <div className="absolute inset-0 z-10 bg-white/70 flex items-center justify-center">
            <Typography variant="p">Loading...</Typography>
          </div>
        )}
      </div>

      {/* Pagination controls */}
      <div className="flex justify-between items-start lg:items-start mt-8 flex-col lg:flex-row gap-4 lg:gap-0">
        <Typography variant="p" className="text-[#B5B7C0]">
          Showing data {from} to {to} of {total} entries
        </Typography>
        <div className="flex justify-center gap-2">
          <Button
            size="icon"
            disabled={currentPage === 1}
            className="px-2 py-3 w-[30px] h-[29px] md:w-[40px] md:h-[39px] hover:!text-white bg-[#F5F5F5] border border-[#EEEEEE]"
            onClick={() => handlePageChange(currentPage - 1)}
          >
            <ChevronLeft color="#404B52" size={18} />
          </Button>

          {getPageNumbers().map((pageNumber) => (
            <Button
              key={pageNumber}
              size="icon"
              className={`px-2 py-3 w-[30px] h-[29px] md:w-[40px] md:h-[39px] hover:!text-white border ${
                pageNumber === currentPage ? "" : "bg-white text-gray-600 border-[#EEEEEE]"
              }`}
              onClick={() => handlePageChange(pageNumber)}
            >
              {pageNumber}
            </Button>
          ))}

          <Button
            size="icon"
            disabled={currentPage === last_page}
            className="px-2 py-3 w-[30px] h-[29px] md:w-[40px] md:h-[39px] hover:!text-white bg-[#F5F5F5] border border-[#EEEEEE]"
            onClick={() => handlePageChange(currentPage + 1)}
          >
            <ChevronRight color="#404B52" size={18} />
          </Button>
        </div>
      </div>
    </div>
  )
}
