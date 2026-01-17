// "use client"
// import React, { useState, useMemo } from "react"
// import {
//   CourseList,
//   CategoryFilter,
//   FilterDropdown,
//   SortDropdown,
// } from "@/components/Landing/courses/coursesPage.tsx"
// import { useCategories } from "@/hooks/landing/useCategories"
// import type { Course } from "@/types/coursesPageInterfaces"
// import type { FilterState } from "@/types/coursesPageInterfaces"
// import type { SortOptionValue } from "@/components/Landing/courses/coursesPage.tsx/SortDropdown"
// import PageState from "@/components/shared/layout/PageState"
// import { Category } from "@/types/categories"
// import { useCoursesPage } from "@/hooks/landing/useCoursesPage"

// // Sample data matching the API response structure
// const sampleCourses: Course[] = [
//   {
//     auth: true,
//     id: 123,
//     status: "active",
//     title: "HVAC Systems",
//     type: "course",
//     live_webinar_status: false,
//     auth_has_bought: false,
//     price: 199.99,
//     price_with_discount: "135",
//     active_special_offer: {
//       id: 45,
//       name: "Christmas Sale",
//       percent: 25,
//       start_date: 1703376000,
//       end_date: 1704585600
//     },
//     duration: 10800,
//     teacher: {
//       full_name: "John Smith",
//       avatar: "/store/15/avatar.jpg",
//       rate: 4.7
//     },
//     rate: 4.8,
//     discount: 50.0,
//     created_at: 1698336000,
//     start_date: null,
//     progress: null,
//     category: "Mechanical",
//     subcategory: "HVAC",
//     chapters_info: {
//       total_chapters: 8,
//       purchasable_chapters: 5,
//       cheapest_chapter: 40,
//       most_expensive_chapter: 75,
//       user_owned_chapters: 1
//     },
//     purchasable_chapters: [
//       {
//         id: 456,
//         title: "System Efficiency",
//         order: 1,
//         price: 49,
//         duration: 600,
//         topics_count: 8,
//         user_has_bought: false,
//         user_has_full_course: false
//       },
//       {
//         id: 457,
//         title: "Maintenance",
//         order: 2,
//         price: 49,
//         duration: 600,
//         topics_count: 8,
//         user_has_bought: false,
//         user_has_full_course: false
//       },
//       {
//         id: 458,
//         title: "Refrigeration",
//         order: 3,
//         price: 49,
//         duration: 600,
//         topics_count: 8,
//         user_has_bought: false,
//         user_has_full_course: false
//       },
//       {
//         id: 459,
//         title: "Equipment Setup",
//         order: 4,
//         price: 49,
//         duration: 600,
//         topics_count: 8,
//         user_has_bought: false,
//         user_has_full_course: false
//       },
//       {
//         id: 460,
//         title: "Software D",
//         order: 5,
//         price: 49,
//         duration: 600,
//         topics_count: 8,
//         user_has_bought: false,
//         user_has_full_course: false
//       }
//     ]
//   },
//   {
//     auth: true,
//     id: 124,
//     status: "active",
//     title: "Electrical Design Fundamentals",
//     type: "course",
//     live_webinar_status: false,
//     auth_has_bought: false,
//     price: 249.99,
//     price_with_discount: "199",
//     active_special_offer: null,
//     duration: 7200,
//     teacher: {
//       full_name: "Sarah Johnson",
//       avatar: "/store/22/avatar.jpg",
//       rate: 4.9
//     },
//     rate: 4.6,
//     discount: 20,
//     created_at: 1698422400,
//     start_date: null,
//     progress: null,
//     category: "Electrical",
//     subcategory: "Design",
//     chapters_info: {
//       total_chapters: 6,
//       purchasable_chapters: 4,
//       cheapest_chapter: 45.99,
//       most_expensive_chapter: 59.99,
//       user_owned_chapters: 0
//     },
//     purchasable_chapters: [
//       {
//         id: 500,
//         title: "Circuit Analysis",
//         order: 1,
//         price: 55,
//         duration: 480,
//         topics_count: 6,
//         user_has_bought: false,
//         user_has_full_course: false
//       },
//       {
//         id: 501,
//         title: "Power Systems",
//         order: 2,
//         price: 59,
//         duration: 540,
//         topics_count: 9,
//         user_has_bought: false,
//         user_has_full_course: false
//       },
//       {
//         id: 502,
//         title: "Control Systems",
//         order: 3,
//         price: 52,
//         duration: 420,
//         topics_count: 7,
//         user_has_bought: false,
//         user_has_full_course: false
//       },
//       {
//         id: 503,
//         title: "Safety Standards",
//         order: 4,
//         price: 48,
//         duration: 360,
//         topics_count: 5,
//         user_has_bought: false,
//         user_has_full_course: false
//       }
//     ]
//   },
//   {
//     auth: true,
//     id: 125,
//     status: "active",
//     title: "Architectural Interior Design",
//     type: "course",
//     live_webinar_status: false,
//     auth_has_bought: true,
//     price: 179.99,
//     price_with_discount: false,
//     active_special_offer: null,
//     duration: 5400,
//     teacher: {
//       full_name: "Michael Chen",
//       avatar: "/store/33/avatar.jpg",
//       rate: 4.8
//     },
//     rate: 4.9,
//     discount: 0,
//     created_at: 1699000000,
//     start_date: null,
//     progress: 45,
//     category: "Architectural",
//     subcategory: "Interior",
//     chapters_info: {
//       total_chapters: 5,
//       purchasable_chapters: 3,
//       cheapest_chapter: 35,
//       most_expensive_chapter: 55,
//       user_owned_chapters: 5
//     },
//     purchasable_chapters: [
//       {
//         id: 600,
//         title: "Space Planning",
//         order: 1,
//         price: 45,
//         duration: 360,
//         topics_count: 6,
//         user_has_bought: true,
//         user_has_full_course: true
//       },
//       {
//         id: 601,
//         title: "Color Theory",
//         order: 2,
//         price: 40,
//         duration: 300,
//         topics_count: 5,
//         user_has_bought: true,
//         user_has_full_course: true
//       },
//       {
//         id: 602,
//         title: "Material Selection",
//         order: 3,
//         price: 55,
//         duration: 420,
//         topics_count: 8,
//         user_has_bought: true,
//         user_has_full_course: true
//       }
//     ]
//   },
//   {
//     auth: true,
//     id: 126,
//     status: "active",
//     title: "Construction Site Management",
//     type: "course",
//     live_webinar_status: false,
//     auth_has_bought: false,
//     price: 299.99,
//     price_with_discount: "249",
//     active_special_offer: {
//       id: 50,
//       name: "New Year Sale",
//       percent: 17,
//       start_date: 1704067200,
//       end_date: 1704672000
//     },
//     duration: 12600,
//     teacher: {
//       full_name: "David Wilson",
//       avatar: "/store/44/avatar.jpg",
//       rate: 4.6
//     },
//     rate: 4.7,
//     discount: 17,
//     created_at: 1697500000,
//     start_date: null,
//     progress: null,
//     category: "Construction",
//     subcategory: "Site Management",
//     chapters_info: {
//       total_chapters: 10,
//       purchasable_chapters: 7,
//       cheapest_chapter: 30,
//       most_expensive_chapter: 65,
//       user_owned_chapters: 0
//     },
//     purchasable_chapters: [
//       {
//         id: 700,
//         title: "Project Planning",
//         order: 1,
//         price: 45,
//         duration: 540,
//         topics_count: 7,
//         user_has_bought: false,
//         user_has_full_course: false
//       },
//       {
//         id: 701,
//         title: "Resource Management",
//         order: 2,
//         price: 50,
//         duration: 600,
//         topics_count: 8,
//         user_has_bought: false,
//         user_has_full_course: false
//       },
//       {
//         id: 702,
//         title: "Safety Protocols",
//         order: 3,
//         price: 55,
//         duration: 480,
//         topics_count: 9,
//         user_has_bought: false,
//         user_has_full_course: false
//       }
//     ]
//   }
// ]

// const Courses: React.FC = () => {
//   const { data, isLoading ,isError} = useCategories()
//   const { data: courses, isLoading: isLoadingCourses, isError: isErrorCourses } = useCoursesPage()
//  const categories: Category[] = data?.data?.categories ?? []

//   const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
//   const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(
//     null
//   )
//   const [filters, setFilters] = useState<FilterState>({
//     priceRange: null,
//     durationRange: null
//   })
//   const [sortBy, setSortBy] = useState<SortOptionValue>("popular")

//   const handleStartLearning = (courseId: number) => {
//     console.log("Start learning course:", courseId)
//   }

//   const handleBuyChapter = (chapterId: number) => {
//     console.log("Buy chapter:", chapterId)
//   }

//   // Filter and sort courses
//   const filteredCourses = useMemo(() => {
//     let result = [...sampleCourses]

//     // Filter by category
//     if (selectedCategory) {
//       const category = categories.find((c) => c.id === Number(selectedCategory))
//       if (category) {
//         result = result.filter(
//           (course) =>
//             course.category.toLowerCase() === category.title.toLowerCase()
//         )
//       }
//     }

//     // Filter by subcategory
//     if (selectedSubcategory) {
//       result = result.filter(
//         (course) =>
//           course.subcategory?.toLowerCase() ===
//           selectedSubcategory.toLowerCase()
//       )
//     }

//     // Filter by price range
//     if (filters.priceRange) {
//       const [min, max] = filters.priceRange
//       result = result.filter((course) => {
//         const price = course.price_with_discount
//           ? parseFloat(course.price_with_discount)
//           : course.price
//         return price >= min && price <= max
//       })
//     }

//     // Filter by duration range (in hours)
//     if (filters.durationRange) {
//       const [min, max] = filters.durationRange
//       result = result.filter((course) => {
//         const hours = course.duration / 60
//         return hours >= min && hours <= max
//       })
//     }

//     // Sort
//     switch (sortBy) {
//       case "rating":
//         result.sort((a, b) => b.rate - a.rate)
//         break
//       case "newest":
//         result.sort((a, b) => b.created_at - a.created_at)
//         break
//       case "price_low":
//         result.sort((a, b) => {
//           const priceA = a.price_with_discount
//             ? parseFloat(a.price_with_discount)
//             : a.price
//           const priceB = b.price_with_discount
//             ? parseFloat(b.price_with_discount)
//             : b.price
//           return priceA - priceB
//         })
//         break
//       case "popular":
//       default:
//         // Keep original order for popular
//         break
//     }

//     return result
//   }, [selectedCategory, selectedSubcategory, filters, sortBy])

//   return (
//    <PageState  isLoading={isLoading}
//       isError={isError}
//       errorMessage="Unable to load home page data">
//      <div className="min-h-screen bg-primary/5 pb-20">
//       <div className=" ">
//         <div className="bg-white  pt-12 py-4">
//           <div className="max-w-360 mx-auto lg:px-20 px-4">
//             {/* Header */}
//             <div className="text-center mb-10">
//               <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
//                 Learn from the best, achieve your goals
//               </h1>
//               <p className="text-gray-500 text-sm sm:text-base max-w-2xl mx-auto">
//                 Browse our curated collection of courses designed to help you
//                 master new skills and advance your career.
//               </p>
//             </div>

//             {/* Explore Categories Section */}
//             <div className="mb-8">
//               <h2 className="text-lg font-semibold text-foreground mb-4">
//                 Explore Categories
//               </h2>

//               <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
//                 {/* Categories */}
//                 <CategoryFilter
//                   selectedCategory={selectedCategory}
//                   selectedSubcategory={selectedSubcategory}
//                   onCategoryChange={setSelectedCategory}
//                   onSubcategoryChange={setSelectedSubcategory}
//                 />

//                 {/* Filter and Sort */}
//                 <div className="flex items-center gap-2 shrink-0">
//                   <FilterDropdown
//                     filters={filters}
//                     onFiltersChange={setFilters}
//                   />
//                   <SortDropdown value={sortBy} onChange={setSortBy} />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//         <div className="max-w-360 mx-auto lg:px-20 px-4 mt-10">
//           {/* Course List */}
//           <CourseList
//             courses={filteredCourses}
//             onStartLearning={handleStartLearning}
//             onBuyChapter={handleBuyChapter}
//           />

//           {/* No results message */}
//           {filteredCourses.length === 0 && (
//             <div className="text-center py-12">
//               <p className="text-muted-foreground">
//                 No courses match your filters. Try adjusting your criteria.
//               </p>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//    </PageState>
//   )
// }

// export default Courses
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

const Courses: React.FC = () => {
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

  const courses: Course[] = coursesData?.data.data ?? []

  /* ===================== HANDLERS ===================== */
  const handleStartLearning = (courseId: number) => {
    console.log("Start learning:", courseId)
  }

  const handleBuyChapter = (chapterId: number) => {
    console.log("Buy chapter:", chapterId)
  }

  /* ===================== RENDER ===================== */
  return (
    <PageState
      isLoading={isLoadingCats || isLoadingCourses}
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
