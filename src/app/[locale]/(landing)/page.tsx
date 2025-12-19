"use client"

import PageState from "@/components/shared/layout/PageState"
import Hero from "@/components/Landing/Home/Hero"
import CategoryCoursesSection from "@/views/landing/Home/CategoryCoursesSection"
import StartJourney from "@/views/landing/Home/StartJourney"
import CourseJourney from "@/views/landing/Home/CourseJourney"
import BestsellingCoursesSection from "@/views/landing/Home/BestsellingCoursesSection"
import CategorySection from "@/views/landing/Home/CategorySection"
import ChooseSection from "@/views/landing/Home/ChooseSection"
import FaqSection from "@/views/landing/Home/FaqSection"

import {
  useCategories,
  useCategoriesCourses
} from "@/hooks/landing/useCategories"
import { useBestSellingCourses } from "@/hooks/landing/useBestSellingCourses"

export default function HomePage() {
  const categories = useCategories()
  const bestSelling = useBestSellingCourses()
  const categoriesCourses = useCategoriesCourses()

  const isLoading =
    categories.isLoading || bestSelling.isLoading || categoriesCourses.isLoading

  const isError =
    categories.isError || bestSelling.isError || categoriesCourses.isError

  return (
    <PageState
      isLoading={isLoading}
      isError={isError}
      errorMessage="Unable to load home page data"
    >
      <main className="overflow-x-hidden flex flex-col gap-20">
        <Hero />
        <div className="lg:px-20 md:px-4 px-1  flex flex-col gap-20">
          <CategoryCoursesSection
            categories={categoriesCourses.data?.data?.categories || []}
          />

          <StartJourney />
          <CourseJourney />

          <BestsellingCoursesSection courses={bestSelling.data?.data || []} />

          <CategorySection
            categories={categories.data?.data?.categories || []}
          />
        </div>
        <div>
          <ChooseSection />
        </div>
        <div className="lg:px-20 md:px-4 px-1">
          <FaqSection />
        </div>
      </main>
    </PageState>
  )
}
