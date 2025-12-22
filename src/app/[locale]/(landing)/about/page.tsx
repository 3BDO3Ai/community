'use client'

import Benefits from '@/components/Landing/about/Benefits'
import AboutHero from '@/components/Landing/about/AboutHero'
import PageState from '@/components/shared/layout/PageState'
import { useAbout } from '@/hooks/landing/useAbout'

export default function AboutPage({
  params,
}: {
  params: { locale: string }
}) {
  const { data, isLoading, isError } = useAbout(params.locale)

  return (
    <PageState
      isLoading={isLoading}
      isError={isError}
      errorMessage="Failed to load about page"
    >
      <section className="max-w-[1600px] mx-auto">
        <AboutHero about={data?.data?.aboutUs} />
        <Benefits benefits={data?.data?.benefits} />
      </section>
    </PageState>
  )
}
