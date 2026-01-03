export const userColumns = [
  {
    key: "id",
    label: "ID",
    sortable: true,
  },
  {
    key: "name",
    label: "Name",
    sortable: true,
    searchable: true,
  },
  {
    key: "email",
    label: "Email",
    searchable: true,
  },
  {
    key: "role",
    label: "Role",
  },
]

export interface TableColumn {
  key: string
  label: string
  sortable?: boolean
  searchable?: boolean
  render?: (row: any) => React.ReactNode
}