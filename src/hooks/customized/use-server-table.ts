import { useState } from "react"

export function useServerTable() {
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [search, setSearch] = useState("")
  const [sorting, setSorting] = useState<any[]>([])

  return {
    // state
    page,
    perPage,
    search,
    sorting,

    // setters
    setPage,
    setPerPage,
    setSearch,
    setSorting,

    // query params (very important)
    query: {
      page,
      perPage,
      search,
      sortBy: sorting?.[0]?.id,
      sortDir: sorting?.[0]?.desc ? "desc" : "asc",
    },
  }
}
