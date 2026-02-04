
"use client"

import React, { useMemo, useState } from "react"
import {
  CourseList,
  CategoryFilter,
  FilterDropdown,
  SortDropdown,
} from "@/components/Landing/courses/coursesPage.tsx"

import { useCategories } from "@/hooks/landing/useCategories"
import { useCoursesPage } from "@/hooks/landing/useCoursesPage"

import PageState from "@/components/shared/layout/PageState"

import type { Course, FilterState } from "@/types/coursesPageInterfaces"
import type { SortOptionValue } from "@/components/Landing/courses/coursesPage.tsx/SortDropdown"
import type { Category } from "@/types/categories"
import type { CoursesQueryParams } from "@/types/coursesPageInterfaces"
import { useRouter } from "@/i18n/routing"

const Courses: React.FC = () => {
  const router = useRouter()
  /* ===================== STATE ===================== */
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null)

  const [filters, setFilters] = useState<FilterState>({
    priceRange: null,
    durationRange: null,
  })

  const [sortBy, setSortBy] = useState<SortOptionValue>("popular")

  /* ===================== DATA ===================== */
  const {
    data: catData,
    isLoading: isLoadingCats,
    isError: isErrorCats,
  } = useCategories()

  const categories: Category[] = catData?.data?.categories ?? []

  /* ===================== QUERY PARAMS ===================== */
  const queryParams: CoursesQueryParams = useMemo(() => {
    return {
      category_id: selectedCategory ? Number(selectedCategory) : undefined,
      subcategory: selectedSubcategory ?? undefined,

      min_price: filters.priceRange?.[0],
      max_price: filters.priceRange?.[1],

      // duration in minutes (backend contract)
      min_duration: filters.durationRange?.[0],
      max_duration: filters.durationRange?.[1],

      sort: sortBy,
    }
  }, [selectedCategory, selectedSubcategory, filters, sortBy])

  const {
    data: coursesData,
    isLoading: isLoadingCourses,
    isError: isErrorCourses,
  } = useCoursesPage(queryParams)

  const courses: Course[] = coursesData?.data?.course ?? []
console.log("coursesData", coursesData)
console.log("coursesData", courses)
  // Determine if it's initial load (no data yet) vs refetch (data exists)
  const isInitialLoad = !coursesData && isLoadingCats

  /* ===================== HANDLERS ===================== */
  const handleStartLearning = (courseId: number) => {
    console.log("Start learning:", courseId)
  router.push(`/courses/${courseId}`)
  }

  const handleBuyChapter = (chapterId: number) => {
    console.log("Buy chapter:", chapterId)
  }

  /* ===================== RENDER ===================== */
  return (
    <PageState
      isLoading={isInitialLoad}
      isError={isErrorCats || isErrorCourses}
      errorMessage="Unable to load courses. Please try again later."
    >
      <div className="min-h-screen bg-primary/5 pb-20">
        {/* ================= HEADER ================= */}
        <div className="bg-white pt-12 py-4">
          <div className="max-w-360 mx-auto lg:px-20 px-4">
            <div className="text-center mb-10">
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
                Learn from the best, achieve your goals
              </h1>
              <p className="text-gray-500 text-sm sm:text-base max-w-2xl mx-auto">
                Browse our curated collection of courses designed to help you
                master new skills and advance your career.
              </p>
            </div>

            {/* ================= FILTERS ================= */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Explore Categories
              </h2>

              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <CategoryFilter
                  selectedCategory={selectedCategory}
                  selectedSubcategory={selectedSubcategory}
                  onCategoryChange={setSelectedCategory}
                  onSubcategoryChange={setSelectedSubcategory}
                />

                <div className="flex items-center gap-2 shrink-0">
                  <FilterDropdown
                    filters={filters}
                    onFiltersChange={setFilters}
                  />
                  <SortDropdown value={sortBy} onChange={setSortBy} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= COURSE LIST ================= */}
        <div className="max-w-360 mx-auto lg:px-20 px-4 mt-10">
          <CourseList
            courses={courses}
            isLoading={isLoadingCourses}
            onStartLearning={handleStartLearning}
            onBuyChapter={handleBuyChapter}
          />

          {courses.length === 0 && !isLoadingCourses && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                No courses match your filters. Try adjusting your criteria.
              </p>
            </div>
          )}
        </div>
      </div>
    </PageState>
  )
}

export default Courses
