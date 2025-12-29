import { USERS } from "./dummy-data"
export function mockUsersApi({
  page = 1,
  perPage = 10,
  search = "",
  sortBy,
  sortDir = "asc",
}: {
  page: number
  perPage: number
  search?: string
  sortBy?: string
  sortDir?: "asc" | "desc"
}) {
  let result = [...USERS]

  // SEARCH
  if (search) {
    result = result.filter((row) =>
      Object.values(row)
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  }

  // SORT
  if (sortBy) {
    result.sort((a: any, b: any) => {
      if (a[sortBy] < b[sortBy]) return sortDir === "asc" ? -1 : 1
      if (a[sortBy] > b[sortBy]) return sortDir === "asc" ? 1 : -1
      return 0
    })
  }

  const total = result.length
  const last_page = Math.ceil(total / perPage)

  const from = (page - 1) * perPage + 1
  const to = Math.min(page * perPage, total)

  return {
    data: result.slice(from - 1, to),
    meta: {
      current_page: page,
      from,
      to,
      per_page: perPage,
      total,
      last_page,
    },
  }
}
