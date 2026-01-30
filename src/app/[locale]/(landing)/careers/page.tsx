"use client"
import CareersHero from '@/components/Landing/careers/HeroCareer'
import CareerCard from '@/components/Landing/careers/CareerCard' // Import your new card
import PageState from '@/components/shared/layout/PageState'
import { useCareers } from '@/hooks/landing/useCareers'
import { useLocale } from 'next-intl'
import React from 'react'

export default function Page() {
  const locale = useLocale()
  const { data: careersData, isLoading, isError } = useCareers(locale)

  return (
    <PageState isLoading={isLoading} isError={isError}>
      <section className="min-h-screen max-w-[1200px] mx-auto px-4 py-12">
        <CareersHero />
        <h2 className=" mt-20 text-2xl font-bold  ">Opening Careers</h2>
        {/* Career Grid */}
        <div className="  grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
          {careersData?.data?.map((job: any) => (
            <CareerCard key={job.id} job={job} />
          ))}
        </div>
        {/* Empty State if no jobs found */}
        {careersData?.data?.length === 0 && (
          <div className="text-center py-20">
            <p className="text-slate-400 text-lg mt-8">No open positions at the moment.</p>
          </div>
        )}
      </section>
    </PageState>
  )
}