'use client'

import { motion } from 'framer-motion'
import { useTranslations, useLocale } from 'next-intl'
import BenefitCard from './BenefitCard'
import { Benefits as BenefitType } from '@/types/About'

export default function Benefits() {
  const tCommon = useTranslations('common')
  const tBenefits = useTranslations('benefits')
  const locale = useLocale()
  const isRTL = locale === 'ar'

  const benefits = tBenefits.raw('items') as BenefitType[]

  return (
    <section className="my-16">
      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={`text-center text-[40px] font-semibold text-primary ${
          isRTL ? 'text-right' : 'text-left'
        }`}
      >
        {tCommon('Benefits')}
      </motion.h2>

      <div className="container mx-auto px-4 grid gap-6 mt-12 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {benefits.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            viewport={{ once: true }}
          >
            <BenefitCard item={item} />
          </motion.div>
        ))}
      </div>
    </section>
  )
}
