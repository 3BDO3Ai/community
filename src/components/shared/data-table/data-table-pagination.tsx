"use client"

import { Button } from "@/components/ui/button"
import { ServerMeta } from "./types"

interface Props {
  meta: ServerMeta
  onPageChange: (page: number) => void
}

export function DataTablePagination({ meta, onPageChange }: Props) {
  return (
    <div className="flex items-center justify-between py-4">
      <span className="text-sm text-muted-foreground">
        Page {meta.page} of {meta.pageCount}
      </span>

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={meta.page === 1}
          onClick={() => onPageChange(meta.page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={meta.page === meta.pageCount}
          onClick={() => onPageChange(meta.page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
