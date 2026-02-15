"use client"

import PageState from "@/components/shared/layout/PageState"
import Hero from "@/components/Landing/Home/Hero"
import BuiltByEngineersSection from "@/views/landing/Home/BuiltByEngineersSection"
import ChooseSection from "@/views/landing/Home/ChooseSection"
import LearningProcessSection from "@/views/landing/Home/LearningProcessSection"
import FAQSectionNew from "@/views/landing/Home/FAQSectionNew"
import Footer from "@/components/shared/layout/Footer"

export default function HomePage() {
  return (
    <PageState
      isLoading={false}
      isError={false}
      errorMessage="Unable to load home page data"
    >
      <main className="flex flex-col">
        {/* Hero Section */}
        <Hero />
        
        {/* Built by Engineers Section */}
        <BuiltByEngineersSection />
        
        {/* Choose Your Engineering Path */}
        <ChooseSection />
        
        {/* Learning Process Steps */}
        <LearningProcessSection />
        
        {/* FAQ Section */}
        <FAQSectionNew />
        
        {/* Footer */}
        <Footer />
      </main>
    </PageState>
  )
}
