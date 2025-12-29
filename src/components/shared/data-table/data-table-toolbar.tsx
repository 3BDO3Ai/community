"use client"

import  Input  from "@/components/ui/input"

export function DataTableToolbar({
  onSearch,
}: {
  onSearch: (value: string) => void
}) {
  return (
    <Input
      placeholder="Search..."
      className="max-w-sm"
      onChange={(e) => onSearch(e.target.value)}
    />
  )
}
