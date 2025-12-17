import React from 'react'

import { FaArrowRight } from 'react-icons/fa';
import Image from 'next/image';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import CategoryTabs from '@/components/Landing/category-tabs/CategoryTabs';
export default function CategorySection({categories}: {categories: any[]}) {
   const t = useTranslations('categories');

    return (
    <motion.section
      className=" mx-auto"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      viewport={{ once: true }}
    >
      <section
        id="categoriesSec"
        className=" bg-white h-[70vh]"
      >
        <div className="max-w-400 mx-auto px-5 md:px-10">
          <div className="gap-6 flex flex-col items-center justify-center">
            <div className="w-full flex items-center gap-10 justify-center">
              <div className="mb-4 flex flex-col text-center gap-2">
                <h2 className="text-black-500 text-[48px] font-bold">{t('title')}</h2>
                <p className="font-normal text-[20px] text-center text-[#999999]">
                  {t('description')}
                </p>
              </div>
              <div className="flex items-center justify-center">
                <Image src="/images/top-category.png" alt={t('imageAlt')} width={50} height={60} />
              </div>
            </div>

            <div className="w-full max-w-350 mx-auto">
              <CategoryTabs categories={categories} />
            </div>

            <div className="text-[#4D4D4D] flex-center flex gap-2 mt-4">
              <p>{t('moreCategories')}</p>
              <div className="flex items-center gap-1">
                <Link href="/en/courses" className="text-[#ff7f24]">
                  {t('browseAll')}
                </Link>
                <FaArrowRight className="text-[#ff7f24]" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </motion.section>
  )
}
