"use client"
import React, { useState } from 'react'
import { useParams } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { Briefcase, Clock, Users, ChevronLeft } from 'lucide-react'
import Link from 'next/link'

import PageState from '@/components/shared/layout/PageState'
import JobApplicationModal from '@/components/Landing/careers/JobApplicationModal'
import { useSingleCareer } from '@/hooks/landing/useCareers' // Ensure you have this hook

export default function CareerDetailsPage() {
  const { id } = useParams()
  const locale = useLocale()
  const t = useTranslations('common')
  const [isModalOpen, setModalOpen] = useState(false)

  // Fetching specifically from /careers/id
  const { data: job, isLoading, isError } = useSingleCareer(id as string, locale)

  return (
    <PageState isLoading={isLoading} isError={isError}>
      <section className="min-h-screen bg-slate-50 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Link href="/careers" className="flex items-center text-slate-500 hover:text-blue-600 mb-8 transition-colors">
            <ChevronLeft size={20} />
            <span>{t('back_to_careers')}</span>
          </Link>

          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-200">
            {/* Header */}
            <div className="border-b border-slate-100 pb-8 mb-8">
              <div className="flex flex-wrap gap-3 mb-4">
                <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold uppercase">
                  {job?.data.level_name}
                </span>
                <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold uppercase">
                  {job?.data.job_type_name}
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-black text-slate-900 mb-4">
                {job?.data.position_title}
              </h1>
              <p className="text-xl text-slate-600 font-medium">{job?.data.company_name}</p>
            </div>

            {/* Content */}
            <div className="prose prose-blue max-w-none">
              <h3 className="text-xl font-bold text-slate-800 mb-4">{t('Description')}</h3>
              <div 
                className="text-slate-600 leading-relaxed"
                dangerouslySetInnerHTML={{ __html:job?.data.description }} 
              />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-12 py-8 border-y border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-50 rounded-xl text-blue-600"><Users size={20}/></div>
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold">{t('Openings')}</p>
                  <p className="font-bold text-slate-800">{job?.data.open_positions}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-50 rounded-xl text-green-600"><Clock size={20}/></div>
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold">{t('Status')}</p>
                  <p className="font-bold text-slate-800 capitalize">{job?.data.status}</p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-12 flex justify-center">
              <button 
                onClick={() => setModalOpen(true)}
                className="w-full md:w-auto bg-primary2 hover:bg-blue-600 text-white px-12 py-4 rounded-2xl font-bold text-lg transition-all transform hover:scale-[1.02] active:scale-95 shadow-xl shadow-slate-200"
              >
                {t('ApplyNow')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Application Dialog */}
      {isModalOpen && (
        <JobApplicationModal 
          id={id as string} 
          onClose={() => setModalOpen(false)} 
        />
      )}
    </PageState>
  )
}