// components/category-tabs/CategoryTabs.tsx
import { Tabs } from "./Tabs"
import { CoursesGrid } from "./CoursesGrid"
import { useCategoryTabs } from "../../../hooks/customized/useCategoryTabs"

export default function CategoryTabs({ categories }: { categories: any[] }) {
  const {
    activeCategoryId,
    activeSubId,
    courses,
    changeCategory,
    changeSubCategory
  } = useCategoryTabs(categories)

  const activeCategory = categories.find(
    c => c.id.toString() === activeCategoryId
  )

  return (
    <section className="space-y-8">
      {/* Main categories */}
      <Tabs
        items={categories}
        activeId={activeCategoryId}
        onChange={changeCategory}
      />

      {/* Sub categories */}
      {activeCategory?.subcategories?.length > 0 && (
        <Tabs
          items={activeCategory.subcategories}
          activeId={activeSubId}
          onChange={changeSubCategory}
        />
      )}

      {/* Courses */}
      <CoursesGrid courses={courses} />
    </section>
  )
}
