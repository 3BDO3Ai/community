import Header from "@/components/Landing/Header"
import Hero from "@/components/Landing/Home/Hero"
import { Button } from "@/components/ui/button"
import { Typography } from "@/components/ui/typography"
import StartJourney from "@/views/landing/Home/StartJourney"
import { useTranslations } from "next-intl"
import { IoMdAdd } from "react-icons/io"

export default function HomePage() {
  return (
    <>
      <>
        <Hero />

        <div className="lg:px-20 md:px-4 px-1">
          <section className="py-16">
            <h2 className="text-2xl font-bold">Featured Courses</h2>
          </section>

          <section className="py-16">
            <h2 className="text-2xl font-bold">Testimonials</h2>
          </section>
          <StartJourney />
        </div>
      </>
    </>
  )
}
