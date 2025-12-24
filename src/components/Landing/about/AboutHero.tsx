"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import SectionHeader from "@/components/shared/SectionHeader"
import { AboutUs } from "@/types/About"

export default function AboutHero() {
    const cards = [
    {
      title: { word1: 'Our', word2: 'Mission' },
      description:
        'To be at the forefront of engineering education, driving innovation through practical learning and real-life projects. We aim to cultivate a generation of engineers who are not only knowledgeable but also equipped to tackle the challenges of the modern world.',
    },
    {
      title: { word1: 'Our', word2: 'Vision' },
      description:
        'At Delveng, we are guided by our core values of Innovation, Integrity, and Excellence. These principles shape every aspect of our work, from course design to customer service, ensuring that we deliver the highest quality education to our learners',
    },
    {
      title: { word1: 'Our', word2: 'Values' },
      description:
        'Our mission is to empower students and professionals with the skills, knowledge, and practical experience needed to excel in the engineering field. Through our comprehensive courses and hands-on projects, we strive to make engineering education accessible, engaging, and relevant.',
    },
    {
      title: { word1: 'Join', word2: 'Us' },
      description:
        'Join us in shaping the future of engineering education. Whether youre a student, professional, or educator, Delveng offers the tools and resources you need to achieve your goals.',
    },
  ];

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
            image="/images/plusIcon.svg"
            word1={"ABOUT"}
            word2={"US"}
            classStyle="text-center md:text-left"
            autoSize
          />

          <p className="text-[18px] md:text-[20px] py-5 text-gray-700">
            Delveng is a leading provider of innovative engineering education,
            dedicated to bridging the gap between academic knowledge and
            practical application. Our mission is to deliver high-quality,
            interactive learning experiences that prepare individuals for
            success in their engineering careers.
          </p>
        </motion.div>

        {/* Image */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="md:w-1/2 flex justify-center"
        >
          <div className="relative w-[400px] h-[600px]">
            <Image
              src={"/images/aboutUs.png"}
              alt="About Hero"
              fill
              className="object-contain"
            />
          </div>
        </motion.div>
      </div>
       <div className="my-20 w-full">
        {cards.length > 0 && (
          <div className="container mx-auto p-7 mt-10 grid md:grid-cols-2 gap-6 w-full">
            {cards.map((card, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="border border-[#D5CDCD] bg-[#ffffff] p-7 rounded-[20px] shadow-md"
              >
                <SectionHeader
                  image="/images/plusIcon.svg"
                  word1={`${card.title.word1}`}
                  word2={`${card.title.word2}`}
                  classStyle="text-center md:text-left !text-[40px] !leading-[30px] my-5"
                />
                <div
                  dangerouslySetInnerHTML={{ __html: card.description }}
                  className="text-sm text-gray-700"
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
