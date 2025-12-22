'use client'

import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import BenefitCard from './BenefitCard'
import { Benefits as BenefitType } from '@/types/About'

interface Props {
  benefits: BenefitType[]
}

export default function Benefits({ benefits }: Props) {
  const t = useTranslations('common')

  return (
    <section className="my-16">
      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center text-[40px] font-semibold text-[#0026B2]"
      >
        {t('Benefits')}
      </motion.h2>

      <div className="grid gap-6 mt-12 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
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
