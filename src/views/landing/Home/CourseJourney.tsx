"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import StartJourneyTitle from "@/components/Landing/Home/StartJourneyTitle"

export default function CourseJourney() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      viewport={{ once: true }}
      className="w-full bg-white"
    >
      <div
        className=" 
          min-h-[70vh]
          grid grid-cols-1 lg:grid-cols-2
          items-center
          gap-12
        "
      >
        {/* ---------- LEFT CONTENT ---------- */}
        <motion.div
          initial={{ opacity: 0, x: 80 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="relative h-[420px]  lg:h-full w-full "
        >

          {/* Track */}
          <div className="relative w-full h-full max-w-md mx-auto lg:mx-0 md:max-w-none">
            <Image
              src="/images/journey.png"
              alt="track"
              fill
              className="object-fill"
            />
          </div>
        </motion.div>

        <StartJourneyTitle />
      </div>
    </motion.section>
  )
}
