"use client"

import { Input } from "@/components/ui/input"

export function DataTableToolbar({
  onSearch,
}: {
  onSearch: (value: string) => void
}) {
  return (
    <Input
      placeholder="Search..."
      className="max-w-sm"
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => onSearch(e.target.value)}
    />
  )
}
