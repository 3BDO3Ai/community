
"use client"

import React from "react"
import { useCategories } from "@/hooks/landing/useCategories"
import { CATEGORY_UI, SUBCATEGORY_UI } from "./category-ui"
import type { Category } from "@/types/categories"

interface CategoryFilterProps {
  selectedCategory: any
  selectedSubcategory: any
  onCategoryChange: (categoryId: any) => void
  onSubcategoryChange: (subcategoryId: any) => void
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  selectedSubcategory,
  onCategoryChange,
  onSubcategoryChange,
}) => {
const { data, isLoading } = useCategories()
 const categories: Category[] = data?.data?.categories ?? []

const activeCategory = categories.find(
    (c) => c.id === selectedCategory
  )

  if (isLoading) {
    return <div className="text-sm text-muted-foreground">Loading…</div>
  }

  return (
    <div className="space-y-4">
      {/* ===== MAIN CATEGORIES ===== */}
      <div className="flex flex-wrap items-center gap-3">
        {categories.map((category) => {
          const isSelected = selectedCategory === category.id
          const ui = CATEGORY_UI[category.title]

          return (
            <button
              key={category.id}
              onClick={() => {
                if (isSelected) {
                  onCategoryChange(null)
                  onSubcategoryChange(null)
                } else {
                  onCategoryChange(category.id)
                  onSubcategoryChange(null)
                }
              }}
              className={`
                category-base
                flex items-center gap-2 px-4 py-2
                text-sm font-medium
                transition-all duration-200
                ${isSelected
                  ? "category-selected"
                  : "category-unselected"}
              `}
            >
              {ui?.icon}
              <span>{category.title}</span>
            </button>
          )
        })}
      </div>

      {/* ===== SUBCATEGORIES ===== */}
      {activeCategory && (
        <div className="subcategory-container animate-fade-in">
          {activeCategory.subcategories.map((sub) => {
            const isSelected = selectedSubcategory === sub.id
            const ui = SUBCATEGORY_UI[sub.title]

            return (
              <button
                key={sub.id}
                onClick={() =>
                  onSubcategoryChange(isSelected ? null : sub.id)
                }
                className={`
                  subcategory-item
                  flex items-center gap-2 px-3 py-2 text-sm
                  transition-all duration-200
                  ${
                    isSelected
                      ? "subcategory-selected"
                      : "subcategory-unselected"
                  }
                `}
              >
                {ui?.icon}
                <span>{ui?.label ?? sub.title}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default CategoryFilter
