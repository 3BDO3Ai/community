"use client"

import React from "react"
import { DataTable } from "@/components/ui/DataTable"
import { mockUsersApi } from "./mock-server"
import { userColumns } from "./columns"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function UsersPage() {
  const [page, setPage] = React.useState(1)
  const [isRefetching, setIsRefetching] = React.useState(false)
  const [sortBy, setSortBy] = React.useState<string | null>(null)
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc")
  const [search, setSearch] = React.useState("")

  const [response, setResponse] = React.useState(() =>
    mockUsersApi({ page: 1, perPage: 10 })
  )

  // Function to toggle sort direction
  const toggleDir = () => (sortDir === "asc" ? "desc" : "asc")

  const handleChange = ({
    page: newPage,
    search: newSearch,
    sortBy: newSortBy,
  }: {
    page?: number
    search?: string
    sortBy?: string
  }) => {
    const nextPage = newPage ?? page
    const nextSearch = newSearch ?? search
    const nextSortBy = newSortBy ?? sortBy
    const nextSortDir =
      newSortBy && newSortBy === sortBy ? toggleDir() : "asc"

    setIsRefetching(true)

    setTimeout(() => {
      const result = mockUsersApi({
        page: nextPage,
        perPage: 10,
        search: nextSearch,
        sortBy: nextSortBy,
        sortDir: nextSortDir,
      })

      setResponse(result)
      setPage(nextPage)
      setSearch(nextSearch)
      setSortBy(nextSortBy ?? null)
      setSortDir(nextSortDir)
      setIsRefetching(false)
    }, 400)
  }

  return (
    <div className="p-6">
      <DataTable
        data={response.data}
        columns={userColumns}
        meta={response.meta}
        isRefetching={isRefetching}
        onChange={handleChange}
        AddBtn={
          <Button><Plus/>Add New User</Button>
        }
      />
    </div>
  )
}
