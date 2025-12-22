'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import SectionHeader from '@/components/shared/SectionHeader'
import { AboutUs } from '@/types/About'

interface Props {
  about: AboutUs[]
}

export default function AboutHero({ about }: Props) {
  const title = about?.[0]?.title ?? ''
  const [word1 = '', word2 = ''] = title.split(' ')

  const heroImage = about?.[0]?.meta_image

  return (
    <section className="bg-white pt-12">
      <div className="container mx-auto px-4 flex flex-col-reverse md:flex-row items-center gap-10">
        
        {/* Text */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="md:w-1/2"
        >
          <SectionHeader
            image="/images/icons-v2/plusIcon.svg"
            word1={word1}
            word2={word2}
            classStyle="text-center md:text-left"
            autoSize
          />

          <p className="text-[18px] md:text-[20px] py-5 text-gray-700">
            {about?.[0]?.description}
          </p>
        </motion.div>

        {/* Image */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="md:w-1/2 flex justify-center"
        >
          {heroImage && (
            <div className="relative w-[400px] h-[600px]">
              <Image
                src={heroImage}
                alt="About Hero"
                fill
                className="object-contain"
              />
            </div>
          )}
        </motion.div>
      </div>
    </section>
  )
}
