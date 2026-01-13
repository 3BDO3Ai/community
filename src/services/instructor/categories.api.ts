import { api } from "../api/auth.api"

export type SubcategoryDto = {
  id: number
  title: string
  icon: string | null
}

export type CategoryDto = {
  id: number
  title: string
  icon: string | null
  color: string | null
  subcategories: SubcategoryDto[]
}

type CategoriesPayload = {
  count: number
  categories: CategoryDto[]
}

type ApiEnvelope<T> = {
  success: boolean
  status: string
  message: string
  data: T
}

export const getCategories = async () => {
  const res = await api.get<ApiEnvelope<CategoriesPayload>>("/categories")

  const categories = res.data?.data?.categories ?? []

  return categories.map((c) => ({
    id: Number(c.id),
    title: String(c.title ?? ""),
    icon: c.icon ?? null,
    color: c.color ?? null,
    subcategories: (c.subcategories ?? []).map((s) => ({
      id: Number(s.id),
      title: String(s.title ?? ""),
      icon: s.icon ?? null
    }))
  })) as CategoryDto[]
}
