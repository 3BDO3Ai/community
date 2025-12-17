// components/category-tabs/useCategoryTabs.ts
import { useEffect, useState } from "react"
// import { Category } from "@/utils/categoriesApi"

export function useCategoryTabs(categories: any[]) {
  const [activeCategoryId, setActiveCategoryId] = useState<string>("")
  const [activeSubId, setActiveSubId] = useState<string>("")
  const [courses, setCourses] = useState<any[]>([])

  useEffect(() => {
    if (!categories.length) return

    const category = categories[0]
    setActiveCategoryId(category.id.toString())

    const sub = category.subcategories?.[0]
    if (sub) {
      setActiveSubId(sub.id.toString())
      setCourses(sub.courses ?? [])
    }
  }, [categories])

  const changeCategory = (id: string) => {
    setActiveCategoryId(id)
    const category = categories.find(c => c.id.toString() === id)

    const sub = category?.subcategories?.[0]
    setActiveSubId(sub?.id?.toString() ?? "")
    setCourses(sub?.courses ?? [])
  }

  const changeSubCategory = (id: string) => {
    setActiveSubId(id)
    const category = categories.find(c => c.id.toString() === activeCategoryId)
    const sub = category?.subcategories?.find((s: { id: { toString: () => string } }) => s.id.toString() === id)
    setCourses(sub?.courses ?? [])
  }

  return {
    activeCategoryId,
    activeSubId,
    courses,
    changeCategory,
    changeSubCategory
  }
}
