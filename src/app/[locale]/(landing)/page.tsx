"use client"
import CategoryCoursesSection from "@/views/landing/Home/CategoryCoursesSection"
import Header from "@/components/Landing/Header"
import Hero from "@/components/Landing/Home/Hero"
import { Button } from "@/components/ui/button"
import { Typography } from "@/components/ui/typography"
import {
  useCategories,
  useCategoriesCourses
} from "@/hooks/landing/useCategories"
import CourseJourney from "@/views/landing/Home/CourseJourney"
import FaqSection from "@/views/landing/Home/FaqSection"
import StartJourney from "@/views/landing/Home/StartJourney"
import { useTranslations } from "next-intl"
import { IoMdAdd } from "react-icons/io"
import ChooseSection from "@/views/landing/Home/ChooseSection"
import CategorySection from "@/views/landing/Home/CategorySection"

export default function HomePage() {
  const { data: categories, isLoading: categoriesLoading } = useCategories()
  const { data: categoriesCourses, isLoading: categoriesCoursesLoading } =
    useCategoriesCourses()

  if (categoriesLoading || categoriesCoursesLoading) {
    return <p>Loading...</p>
  }

  if (categories) {
    console.log("Categories:", categories)
  }
  return (
    <>
      <>
        <Hero />

        <div className="lg:px-20 md:px-4 px-1">
          <section className="py-16">
            <h2 className="text-2xl font-bold">Featured Courses</h2>
          </section>

 <div className="mt-8 md:mt-10 lg:mt-20">
          <CategorySection categories={categories?.data?.categories || []} />
          </div>
        <div className="mt-8 md:mt-10 lg:mt-20">
          <StartJourney />
          </div>
          
          <div className="mt-8 md:mt-10 lg:mt-20">
            <CourseJourney />
          </div>
        </div>
        <div className="mt-8 md:mt-10 lg:mt-20 ">
          <ChooseSection />
        </div>
        <div className="lg:px-20 md:px-4 px-1">
          <div className="mt-8 md:mt-10 lg:mt-20">
            <CategoryCoursesSection
              categories={categoriesCourses?.data?.categories || []}
            />
          </div>
          <div className="my-8 md:my-10 lg:my-20">
            <FaqSection />
          </div>
        </div>
      </>
    </>
  )
}
